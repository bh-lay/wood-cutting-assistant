## 1. 全屏布局重构

- [x] 1.1 修改 `App.vue`：移除 flex 布局，canvas 作为全屏底层（`CanvasView` 改为 `position: fixed; inset: 0`），Toolbar / SidePanel 改为 fixed 叠加层
- [x] 1.2 修改 `CanvasView.vue`：组件根元素改为 `position: fixed; inset: 0`，移除原有 `w-full h-full` 约束

## 2. fitView 留白更新

- [x] 2.1 在 `CanvasView.vue` 中定义 `FIT_PAD = { top: 120, right: 60, bottom: 60, left: 300 }`，替换原有 `margin = 60` 逻辑
- [x] 2.2 更新 `fitView()` 使用 `FIT_PAD` 计算可用区域及偏移，确保内容不被浮层遮挡

## 3. Toolbar 半透明 fixed 样式

- [x] 3.1 修改 `Toolbar.vue`：根元素加 `position: fixed; top: 0; left: 0; right: 0; z-index: 50`，背景改为 `rgba(15,17,23,0.8)` + `backdrop-filter: blur(16px) saturate(160%)`
- [x] 3.2 移除 `App.vue` 中 Toolbar 原有的文档流占位（不再需要 flex-col 中的顶部高度）

## 4. SidePanel 半透明 fixed 样式

- [x] 4.1 修改 `SidePanel.vue`：根元素加 `position: fixed; top: 0; left: 0; bottom: 0; z-index: 40; width: 300px`，背景同 Toolbar
- [x] 4.2 确保 SidePanel 内容区设 `overflow-y: auto; max-height: 100vh` 防止溢出不可滚动

## 5. 噪点背景纹理

- [x] 5.1 在 `CanvasView.vue` `onMounted` 中生成 256×256 离屏 canvas 噪点纹理（随机像素覆盖率 ~3%，alpha ~10），存入模块变量 `noisePattern`
- [x] 5.2 在 `render()` 的 `clearRect` 之后、`drawGridDots` 之前，用 `noisePattern` 填充整个画布背景
- [x] 5.3 移除原有 `drawGridDots` 函数及调用（噪点替代点阵）

## 6. 利用率统计移至右下角 Overlay

- [x] 6.1 新建 `src/components/StatsOverlay.vue`：`position: fixed; bottom: 24px; right: 24px; z-index: 40`，从 store 读取统计数据，`v-if` 控制仅在有 placements 时显示，样式与 Toolbar 一致（半透明磨砂）
- [x] 6.2 在 `App.vue` 中引入并渲染 `StatsOverlay`
- [x] 6.3 从 `SidePanel.vue` 中移除原有利用率统计区块
