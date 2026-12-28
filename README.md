# DeskSight

一个轻量、离线优先的 Chrome 扩展：按你选择的间隔提醒起身活动和放松眼睛，并记录当天完成次数。它不需要账号，也不访问网页内容。

> DeskSight 提供健康习惯提醒，不构成医疗建议。如有持续的眼部或身体不适，请咨询专业人士。

## 功能

- 可开启或暂停提醒；可选 1、20、30、45 或 60 分钟间隔
- 到点弹出短暂的活动与护眼提示窗口，并发送 Chrome 通知
- 通知中可标记“已完成”或延后 10 分钟
- 记录当天完成次数并显示在扩展图标角标上
- 内置“立即测试提醒”和 1 分钟验证，方便确认 Chrome 通知配置
- 所有设置和计数只保存在本机 Chrome 扩展存储中

## 安装（开发者模式）

DeskSight 目前以解压扩展形式发布。

1. 下载或克隆本仓库。
2. 在 Chrome 地址栏打开 `chrome://extensions/`。
3. 打开右上角的“开发者模式”。
4. 点击“加载已解压的扩展程序”。
5. 选择本仓库根目录（包含 `manifest.json` 的 `chrome-rest-eye-reminder` 文件夹）。
6. 将 DeskSight 固定到工具栏，点击图标即可查看和修改设置。

若更新了代码，请在 `chrome://extensions/` 的 DeskSight 卡片上点击刷新按钮。

## 设置为 20 分钟提醒

1. 点击 Chrome 工具栏中的 DeskSight 图标。
2. 确认右上角开关处于开启状态。
3. 在“提醒间隔”下拉菜单中选择“20 分钟”。
4. 弹窗会显示下一次提醒时间；选择后会从当前时刻重新计时。

需要先验证效果时，选择“1 分钟测试”或点击“立即测试提醒”。请保持 Chrome 运行，并确认系统没有禁止 Chrome 通知。

## 测试

本项目没有构建步骤或第三方运行时依赖。提交前可运行以下静态检查：

```sh
node --check background.js
node --check popup.js
node --check reminder.js
python3 -m json.tool manifest.json >/dev/null
```

建议再进行一次手动冒烟测试：加载扩展后，依次测试开启/暂停、20 分钟设置、立即测试提醒、完成计数、重置计数，以及通知中的“已完成”和“10 分钟后提醒”。

## 隐私

- 不收集、传输或出售个人数据。
- 不使用网络请求、分析 SDK、远程代码或广告服务。
- 仅使用 Chrome 的本地扩展存储保存开关状态、提醒间隔、下次提醒时间和当天完成次数。
- `alarms` 用于计时，`notifications` 用于通知，`windows` 用于展示提醒窗口，`storage` 用于保存上述本地设置。

## 开发

这是 Manifest V3 扩展。核心逻辑位于 `background.js`，工具栏面板位于 `popup.*`，提醒窗口位于 `reminder.*`。修改后在扩展管理页刷新即可重新加载。

## Agent Skill

支持 [Agent Skills](https://agentskills.io/home) 的助手可读取 [skills/desksight/SKILL.md](skills/desksight/SKILL.md)，以获得安装、20 分钟设置、测试提醒、故障排查和隐私边界的简明操作指南。克隆或下载本仓库后，向助手提供该 `SKILL.md` 路径，或在支持 Skill 自动发现的环境中从仓库根目录加载 `skills/desksight`；该 Skill 不会绕过 Chrome 开发者模式、系统通知或浏览器交互权限。

## 许可证

[MIT](LICENSE) © 2026 Mrs.Wu
