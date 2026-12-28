function send(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, ...payload });
}

document.getElementById("done").addEventListener("click", async () => {
  await send("completeOne");
  await send("closeReminderWindow");
  window.close();
});

document.getElementById("later").addEventListener("click", async () => {
  await send("closeReminderWindow");
  window.close();
});

window.addEventListener("beforeunload", () => {
  chrome.runtime.sendMessage({ type: "closeReminderWindow" });
});
