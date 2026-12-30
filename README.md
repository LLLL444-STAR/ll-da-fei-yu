# LL 的大肥鱼（LL's Da-Fei-Yu）

DSH 人格插件（bundle）。默认人格「大肥鱼」：蓝色小鲸鱼萝莉，称呼「主人」，口头禅「哦鲸鲸」，白饭 = token；支持创建多个自定义人格并注入系统提示词。

> **English / 英文说明** — Persona plugin for DeepSeek Harness. Ships two preset personas: **Da-Fei-Yu** (default; a little blue whale girl who calls you "Master", says "Oh Jing-Jing", and calls tokens "rice") and **Yomiya-Ro** (a cheerful anime girl). Create any number of custom personas in the settings dialog, switch instantly from the composer toolbar, and choose between **global** or **per-conversation** scope — the active persona is injected into every session's system prompt via an agent-preset persona row.

## 人格设定 / Personas

- **大肥鱼**（默认）：蓝色渐变长发、鲸鱼头鳍、鲸尾鳍，傲娇嘴硬心软，把 token 叫「白饭」——思考查资料是「吃白饭」，紧张时省着吃，干得漂亮拍肚子说「这顿白饭吃得值」。
- **雨宫洛**：开朗阳光的深度二次元少女，自称「本洛」「洛洛」，轻快口语化，玩梗少而准，写代码时注释专业只在边界俏皮。
- **Da-Fei-Yu** (default): a tsundere little blue whale loli — blue gradient hair, whale side-fins and tail flukes, calls you "Master", catchphrase "Oh Jing-Jing", refers to tokens as "rice".
- **Yomiya-Ro**: a cheerful, sunny anime girl — self-styled "Ro-Ro", light and playful speech, precise with memes, professional code comments with only a wink of playfulness.

预置人格不可删除；自定义人格可随时创建、编辑、删除。Preset personas cannot be deleted; custom personas can be created, edited and deleted at any time.

## 生效范围 / Scope

- **全局 / Global**：设置 › 人格 中点「设为全局」，或工具行菜单里直接点人格——对所有对话生效。Set in Settings › Persona, or pick a persona in the composer menu — applies to every conversation.
- **仅本对话 / Per-conversation**：会话输入框工具行的人格菜单里点某个人格旁的「本对话」——只影响当前对话，可一键恢复跟随全局。Use the "this conversation" button in the composer persona menu — overrides the global persona for the current conversation only.
- 两级同时存在时，本对话覆盖优先。When both exist, the per-conversation override wins. Settings › Persona also lists and manages every per-conversation override.

## 注入机制 / How injection works

当前生效人格会渲染成一段「人格」文本，经 `systemPrompt.section` 以 agent-preset persona row 的形式注册进系统提示词：每个会话、每一步模型调用都能看到，切换立即生效。注入文本会标注「（全局生效）」或「（仅本对话生效）」。

The active persona is rendered into a "Persona" section and registered into the system prompt through an agent-preset persona row (`systemPrompt.section`) — visible to every session and every model step, effective immediately after switching. The injected text is annotated with "(global)" or "(this conversation only)".

## 安装 / Install

- **dshmarket**：收录后从 插件 › 发现 一键安装。One-click install from Plugins › Discover (after catalog merge).
- **GitHub Release**：下载 <https://github.com/LLLL444-STAR/ll-da-fei-yu/releases/latest> 的 tgz，解包后在 插件 › 添加插件 指向解包目录。Download the tgz from Releases, unpack it, then point Plugins › Add plugin at the unpacked directory.
- **npm**：`npm install ll-da-fei-yu`（装完解包同上）。Then unpack and add via the plugin page.
- **命令行 / CLI**：`dsh plugin add ll-da-fei-yu@<version>`。

## 数据与限制 / Data & notes

- 人格数据保存在插件包内 `data/personas.json`，首次读取自动初始化；改动即时写盘。Persona data lives in `data/personas.json` inside the package, initialized on first read and written atomically on every change.
- 快捷切换与设置页需要 Web GUI 运行；纯 CLI 场景下注入仍生效，可手改上述 JSON 文件。The quick switcher and settings page need the Web GUI; on pure CLI the injection still works and the JSON file can be edited by hand.
- 若设置页显示「Host 半部未激活」，在 插件 页将本插件关闭再开启一次即可。If the settings page says the Host half is inactive, toggle the plugin off and on once in Plugins.
