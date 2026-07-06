## 1. 样例文件

- [x] 1.1 创建 `public/samples/` 目录，将用户提供的 JSON 保存为 `public/samples/furniture.json`

## 2. App.vue 加载逻辑

- [x] 2.1 在 `App.vue` 的 `onMounted` 中，读取 `new URLSearchParams(location.search).get('sample')`
- [x] 2.2 对样例名做白名单校验：`/[^a-zA-Z0-9-]/.test(name)` 则跳过
- [x] 2.3 校验通过时，`fetch('/samples/' + name + '.json')`，成功则调用 `store.deserialize(text)`，并调用 `canvasView.value?.fitView()`
- [x] 2.4 fetch 或 deserialize 失败时静默 catch，fallback 到原有默认板材初始化逻辑（`store.addBoard(2440, 1220)`）
- [x] 2.5 无 `?sample` 参数时保持原有逻辑不变
