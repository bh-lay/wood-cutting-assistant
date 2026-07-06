## Context

应用目前在 `App.vue` 的 `onMounted` 中初始化一块默认板材，然后等用户手动操作。没有任何预置演示数据，新用户无法直观了解功能全貌。

## Goals / Non-Goals

**Goals:**
- 通过 `?sample=xxx` URL 参数，在页面加载时自动注入演示数据
- 内置 `furniture.json` 样例，可通过 `?sample=furniture` 访问
- 加载失败时静默降级，不影响正常使用

**Non-Goals:**
- 不提供样例选择 UI
- 不支持从外部域名加载（仅限 `public/samples/` 目录）
- 不持久化"当前是样例"的状态

## Decisions

**1. 静态文件放 `public/samples/`，用 `fetch` 加载**

样例文件作为静态资产，Vite 会直接透传到构建输出。使用 `fetch('/samples/xxx.json')` 加载，无需额外打包配置。
替代方案：import 动态导入 → 会被打包进 chunk，不利于后续扩展更多样例。

**2. 在 `App.vue` `onMounted` 最早处检测，优先于默认板材初始化**

检测到 `?sample` 参数时跳过 `store.addBoard(2440, 1220)` 的默认初始化，改为用样例数据的 `store.deserialize()`。
若 fetch 失败则 fallback 到原来的默认初始化逻辑。

**3. 样例名只允许字母、数字、连字符（白名单校验）**

防止路径穿越：`/[^a-zA-Z0-9-]/.test(name)` 则直接 fallback。

## Risks / Trade-offs

- [网络请求失败] → 静默 catch，fallback 到空白画布，用户无感知
- [样例文件格式损坏] → `store.deserialize()` 内部有 try/catch，同样 fallback
