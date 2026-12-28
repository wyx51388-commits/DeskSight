const enabled = document.getElementById("enabled");
const statusText = document.getElementById("statusText");
const completedToday = document.getElementById("completedToday");
const interval = document.getElementById("interval");
const intervalText = document.getElementById("intervalText");
const nextReminder = document.getElementById("nextReminder");
const complete = document.getElementById("complete");
const oneMinuteTest = document.getElementById("oneMinuteTest");
const test = document.getElementById("test");
const reset = document.getElementById("reset");

function send(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, ...payload });
}

function render(state) {
  enabled.checked = state.enabled;
  completedToday.textContent = state.completedToday;
  interval.value = String(state.intervalMinutes);
  intervalText.textContent = state.intervalMinutes;
  nextReminder.textContent = formatNextReminder(state);
  statusText.textContent = state.enabled
    ? "提醒已开启，会按间隔弹出通知。"
    : "提醒已暂停。";
}

function formatNextReminder(state) {
  if (!state.enabled) return "已暂停";
  if (!state.nextReminderAt) return "正在安排";

  const date = new Date(state.nextReminderAt);
  const minutes = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 60000));
  const time = date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return `${time}，约 ${minutes} 分钟后`;
}

async function refresh() {
  render(await send("getState"));
}

enabled.addEventListener("change", async () => {
  render(await send("setEnabled", { enabled: enabled.checked }));
});

interval.addEventListener("change", async () => {
  render(await send("setInterval", { intervalMinutes: interval.value }));
});

complete.addEventListener("click", async () => {
  render(await send("completeOne"));
});

oneMinuteTest.addEventListener("click", async () => {
  const state = await send("startOneMinuteTest");
  render(state);
  statusText.textContent = "已切到 1 分钟验证，保持 Chrome 开着等待弹窗。";
});

test.addEventListener("click", async () => {
  const state = await send("testReminder");
  render(state);
  statusText.textContent = state.enabled
    ? "测试提醒已发送，请看屏幕右上角通知。"
    : "提醒已暂停，先打开右上角开关。";
});

reset.addEventListener("click", async () => {
  render(await send("resetToday"));
});

refresh();
