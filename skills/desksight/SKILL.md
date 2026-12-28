---
name: desksight
description: Use when an agent needs to help a user install, configure, test, troubleshoot, or explain privacy for the DeskSight Chrome extension.
---

# DeskSight Chrome Extension

Use this skill to give an accurate, permission-aware setup guide for DeskSight. DeskSight is a local Manifest V3 extension; it does not replace Chrome, operating-system, or user interaction permissions.

## Setup and verify

1. Download the release ZIP or clone `https://github.com/wyx51388-commits/DeskSight`, then open the cloned repository folder.
2. In Chrome, open `chrome://extensions/`, turn on **Developer mode**, choose **Load unpacked**, and select the folder that contains `manifest.json`.
3. Pin DeskSight, open its toolbar popup, turn reminders on, and select **20 minutes** from **Reminder interval**. The next-reminder text should update from the current time.
4. Choose **Test reminder now**. For a timed check, choose **Start 1-minute verification** and keep Chrome running.

## If a reminder does not appear

| Symptom | Check |
| --- | --- |
| Chrome rejects the folder | Select the repository root containing `manifest.json`, not its parent folder. |
| Popup says reminders are paused | Turn on the popup switch and choose the interval again. |
| No system notification | Allow Chrome notifications in the operating system and keep Chrome running; use **Test reminder now** to retest. |
| Reminder window is missing | Check whether a DeskSight popup window is behind another window, then reload the extension in `chrome://extensions/`. |

Do not claim to bypass Developer mode, Chrome notification controls, operating-system notification settings, or browser interaction permissions. Ask the user to perform any permission change that Chrome or the operating system requires.

## Privacy boundary

DeskSight has no account, network request, analytics SDK, remote code, or ad service. It stores only reminder settings, schedule information, and today’s completion count in Chrome local extension storage. Its permissions are `alarms`, `notifications`, `storage`, and `windows`; it does not read page content.

## Example response shape

For “Set DeskSight to 20 minutes, but test reminders are not visible,” provide the four setup steps, then the notification troubleshooting row, and state that the user must approve any Chrome or system notification permission.
