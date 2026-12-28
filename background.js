const DEFAULT_SETTINGS = {
  enabled: true,
  intervalMinutes: 30,
  completedToday: 0,
  lastCompletedDate: todayKey(),
  nextDueAt: null,
  lastReminderAt: null
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function getState() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  const state = { ...DEFAULT_SETTINGS, ...stored };

  if (state.lastCompletedDate !== todayKey()) {
    state.completedToday = 0;
    state.lastCompletedDate = todayKey();
    await chrome.storage.local.set({
      completedToday: 0,
      lastCompletedDate: state.lastCompletedDate
    });
  }

  return state;
}

async function getStateWithAlarm() {
  const state = await getState();
  return {
    ...state,
    nextReminderAt: state.nextDueAt
  };
}

async function updateBadge() {
  const state = await getState();
  await chrome.action.setBadgeBackgroundColor({ color: "#2563eb" });
  await chrome.action.setBadgeText({
    text: state.enabled ? String(state.completedToday) : ""
  });
}

async function ensureTicker() {
  const ticker = await chrome.alarms.get("restEyeTicker");
  if (!ticker) {
    await chrome.alarms.create("restEyeTicker", {
      delayInMinutes: 1,
      periodInMinutes: 1
    });
  }
}

async function scheduleNext(delayMinutes) {
  const nextDueAt = Date.now() + delayMinutes * 60 * 1000;
  await chrome.storage.local.set({ nextDueAt });
  await ensureTicker();
}

async function ensureReminderScheduled() {
  const state = await getState();
  if (!state.enabled) {
    await chrome.alarms.clear("restEyeTicker");
    return;
  }

  if (!state.nextDueAt || state.nextDueAt <= Date.now()) {
    await scheduleNext(state.intervalMinutes);
  } else {
    await ensureTicker();
  }
}

async function getReadyState() {
  await ensureReminderScheduled();
  return getStateWithAlarm();
}

async function showReminder(notificationId = `rest-eye-reminder-${Date.now()}`) {
  const state = await getState();
  if (!state.enabled) return;

  await openReminderWindow();

  return chrome.notifications.create(notificationId, {
    type: "basic",
    iconUrl: "icon128.png",
    title: "该休息一下了",
    message: "起身活动 2 分钟，再看远处放松眼睛 1 分钟。",
    priority: 2,
    buttons: [
      { title: "已完成" },
      { title: "10 分钟后提醒" }
    ],
    requireInteraction: true
  });
}

async function fireDueReminder() {
  const state = await getState();
  if (!state.enabled) return;
  if (!state.nextDueAt || Date.now() < state.nextDueAt) return;

  await chrome.storage.local.set({ lastReminderAt: Date.now() });
  await showReminder();
  await scheduleNext(state.intervalMinutes);
}

async function openReminderWindow() {
  const existing = await chrome.storage.local.get({ reminderWindowId: null });
  if (existing.reminderWindowId) {
    try {
      await chrome.windows.update(existing.reminderWindowId, { focused: true });
      return;
    } catch (_error) {
      await chrome.storage.local.remove("reminderWindowId");
    }
  }

  const windowInfo = await chrome.windows.create({
    url: chrome.runtime.getURL("reminder.html"),
    type: "popup",
    width: 420,
    height: 520,
    focused: true
  });

  if (windowInfo.id) {
    await chrome.storage.local.set({ reminderWindowId: windowInfo.id });
  }
}

async function completeOne() {
  const state = await getState();
  await chrome.storage.local.set({
    completedToday: state.completedToday + 1,
    lastCompletedDate: todayKey()
  });
  const notifications = await chrome.notifications.getAll();
  await Promise.all(
    Object.keys(notifications)
      .filter((id) => id.startsWith("rest-eye-reminder"))
      .map((id) => chrome.notifications.clear(id))
  );
  await updateBadge();
}

async function start() {
  await chrome.alarms.clear("restEyeReminder");
  const state = await getState();
  if (state.enabled) {
    if (!state.nextDueAt || state.nextDueAt <= Date.now()) {
      await scheduleNext(state.intervalMinutes);
    }
    await ensureTicker();
  } else {
    await chrome.alarms.clear("restEyeTicker");
  }
  await updateBadge();
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(Object.keys(DEFAULT_SETTINGS));
  await chrome.storage.local.set({ ...DEFAULT_SETTINGS, ...existing });
  await start();
  await showReminder();
});

chrome.runtime.onStartup.addListener(start);

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "restEyeTicker") {
    fireDueReminder();
  }
});

chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  if (buttonIndex === 0) {
    await completeOne();
    return;
  }

  await chrome.notifications.clear(notificationId);
  await scheduleNext(10);
});

chrome.notifications.onClicked.addListener(async () => {
  await chrome.runtime.openOptionsPage().catch(() => undefined);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message.type === "getState") {
      sendResponse(await getReadyState());
      return;
    }

    if (message.type === "setEnabled") {
      await chrome.storage.local.set({ enabled: message.enabled });
      await start();
      sendResponse(await getStateWithAlarm());
      return;
    }

    if (message.type === "setInterval") {
      const intervalMinutes = Number(message.intervalMinutes);
      await chrome.storage.local.set({ intervalMinutes });
      const state = await getState();
      if (state.enabled) {
        await scheduleNext(intervalMinutes);
      }
      sendResponse(await getStateWithAlarm());
      return;
    }

    if (message.type === "completeOne") {
      await completeOne();
      sendResponse(await getReadyState());
      return;
    }

    if (message.type === "resetToday") {
      await chrome.storage.local.set({
        completedToday: 0,
        lastCompletedDate: todayKey()
      });
      await updateBadge();
      sendResponse(await getReadyState());
      return;
    }

    if (message.type === "testReminder") {
      const notificationId = await showReminder(`rest-eye-reminder-test-${Date.now()}`);
      sendResponse({ ...(await getReadyState()), notificationId });
      return;
    }

    if (message.type === "startOneMinuteTest") {
      await chrome.storage.local.set({
        enabled: true,
        intervalMinutes: 1
      });
      await scheduleNext(1);
      await updateBadge();
      sendResponse(await getReadyState());
      return;
    }

    if (message.type === "closeReminderWindow") {
      await chrome.storage.local.remove("reminderWindowId");
      sendResponse(await getStateWithAlarm());
    }
  })();

  return true;
});
