# canvas-view-component Spec

## Purpose

Vue 3 `<CanvasView>` component rendering the interactive canvas with reactive store sync, drag/pan/zoom interactions, right-click context menu, and responsive resizing.

## Requirements

### Requirement: Canvas 渲染与 store 响应式同步
`<CanvasView>` SHALL 通过 `watch` 监听 `store.placements`、`store.showCutPath`、`store.boards` 的变化，自动触发 canvas 重绘，无需手动调用 `render()`。

#### Scenario: 添加碎片后自动重绘
- **WHEN** store 中新增一个 placement
- **THEN** canvas 在下一个微任务内重绘，新碎片出现在画布上

### Requirement: 拖拽、平移、缩放交互
`<CanvasView>` SHALL 在 `onMounted` 时注册 canvas 事件监听器（mousedown/mousemove/mouseup/mouseleave/wheel/contextmenu），在 `onUnmounted` 时全部移除，实现碎片拖拽（含吸附对齐）、空格平移、滚轮缩放。

#### Scenario: 碎片拖拽吸附
- **WHEN** 拖拽碎片靠近另一碎片边缘（≤10px 屏幕距离）
- **THEN** 碎片吸附对齐，显示青色虚线辅助线

#### Scenario: 组件卸载时清理事件
- **WHEN** CanvasView 组件被卸载
- **THEN** 所有 canvas 事件监听器已移除，无内存泄漏

### Requirement: 右键上下文菜单
`<CanvasView>` SHALL 渲染一个绝对定位的右键菜单（含旋转/删除），通过 Vue 响应式变量控制显示/隐藏，并传递当前目标 placement。

#### Scenario: 右键旋转
- **WHEN** 右键点击碎片并选择旋转
- **THEN** 碎片旋转 90°，若旋转后越界或重叠则回滚并提示

### Requirement: fitView 和 ResizeObserver
`<CanvasView>` SHALL 在 `onMounted` 时注册 `ResizeObserver` 监听容器尺寸变化，自动调用 `resizeCanvas()`；暴露 `fitView()` 方法供父组件通过 `ref` 调用。

#### Scenario: 窗口缩放时画布自适应
- **WHEN** 用户调整浏览器窗口大小
- **THEN** canvas 尺寸更新并重绘，板材仍完整可见
