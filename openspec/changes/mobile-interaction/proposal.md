## Why

当前应用完全面向桌面设计：固定布局、鼠标事件、键盘快捷键。在 iPad / 手机上无法正常使用——侧边栏遮挡画布、触控拖拽无响应、按钮过小难以点击。随着用户在工作现场（如木工车间）使用平板查看方案的需求增加，移动端体验亟需改善。

## What Changes

- 画布交互从鼠标事件扩展为 Pointer Events（同时支持触控和鼠标）
- 支持双指捏合缩放（pinch-to-zoom）和单指/双指平移
- 侧边栏在移动端改为可收起的抽屉（drawer），默认收起，通过悬浮按钮唤出
- 顶部导航栏在窄屏下折叠为汉堡菜单或精简版
- 触控目标（按钮、输入框 ±/−）尺寸不低于 44×44px
- 操作提示文字在触控设备上调整为对应的手势说明

## Capabilities

### New Capabilities

- `mobile-canvas-gestures`: 画布触控手势支持——pinch-to-zoom、双指平移、单指拖拽碎片
- `mobile-layout`: 侧边栏抽屉、导航栏响应式折叠、移动端整体布局适配

### Modified Capabilities

- `canvas-view-component`: 画布交互事件层从 Mouse Events 扩展为 Pointer Events
- `side-panel-components`: 侧边栏在移动端变为可收起抽屉
- `vue3-app-shell`: App 顶层增加设备断点检测，驱动布局模式切换

## Impact

- `src/components/CanvasView.vue`：事件监听器替换为 pointer 系列，新增 pinch/pan 手势状态机
- `src/components/SidePanel.vue`：新增抽屉模式 prop + 动画
- `src/components/Toolbar.vue`：窄屏折叠逻辑
- `src/App.vue`：断点检测（`window.matchMedia` 或 ResizeObserver），向子组件传递 `isMobile`
- `src/components/NumInput.vue`：触控目标尺寸保证 ≥44px
