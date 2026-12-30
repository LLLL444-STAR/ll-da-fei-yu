# LL 的大肥鱼

DSH 人格插件（bundle）。内置「大肥鱼」（默认）与「雨宫洛」两个人格：大肥鱼是蓝色小鲸鱼萝莉，称呼「主人」，口头禅「哦鲸鲸」，白饭 = token；支持任意多个自定义人格、全局/仅本对话两级生效，并注入系统提示词。

## 安装

- Web GUI：插件 › 添加插件 › 选择本目录（或解包后的目录）。
- 命令行：把本 tgz 解包后，用 `plugin_manager` 的 `install_bundle` 传入解包目录。

## 结构

- `index.js` — Host：`systemPrompt.section` 注入人格；`/api/ll-da-fei-yu/personas` 路由读写数据。
- `client.js` — Web：设置 › 人格 管理页 + 会话工具行快捷切换。
- `data/personas.json` — 运行时生成的人格数据（内置大肥鱼 + 自定义人格 + activeId）。

## 导出 API

- `GET /api/ll-da-fei-yu/personas` → `{ ok, data: { activeId, personas } }`
- `PUT /api/ll-da-fei-yu/personas`，body `{ activeId }` 或 `{ personas: [...] }` → `{ ok, data }`

内置大肥鱼（id `da-fei-yu`）始终存在且不可删除。
