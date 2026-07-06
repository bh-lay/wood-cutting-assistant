## Why

当前界面布局固定，画布区域受限，顶部导航和侧边栏遮挡画布内容，视觉层次不够清晰。通过全屏画布 + fixed 浮层布局 + 细微背景纹理，提升整体空间感与专业质感。

## What Changes

- 画布区域改为全屏（占满整个视口），内容通过 padding 留白避开 UI 元素
- 默认留白：上 120px、右 60px、下 60px、左 300px（对齐侧边栏宽度）
- 画布背景增加细微暗色纹理（提供多种方案供用户选择）
- 顶部导航栏改为 fixed 布局，背景加半透明磨砂效果
- 侧边栏改为 fixed 布局，背景加半透明磨砂效果
- 利用率统计面板从侧边栏底部移至画布右下角悬浮展示

## Capabilities

### New Capabilities

- `canvas-fullscreen-layout`: 画布全屏布局，UI 浮层叠加，带默认留白的 fitView 逻辑
- `canvas-background-texture`: 画布背景细微纹理（点阵 / 网格 / 噪点等暗色方案）
- `stats-overlay`: 利用率统计作为画布右下角固定悬浮组件

### Modified Capabilities

- `layout-ui`: 顶部导航和侧边栏改为 fixed + 半透明，不再占据文档流空间

## Impact

- `src/App.vue`：整体布局结构调整为全屏 canvas + fixed 浮层
- `src/components/CanvasView.vue`：fitView 留白逻辑更新；背景纹理绘制
- `src/components/Toolbar.vue`：改为 fixed 定位，半透明背景
- `src/components/SidePanel.vue`：改为 fixed 定位，半透明背景
- 新增或修改统计展示组件（右下角 overlay）
