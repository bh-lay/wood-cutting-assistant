## Why

当前实现为单文件纯原生 HTML + CSS + Vanilla JS，随功能增加维护成本高，缺乏组件化和类型约束。迁移到 Vue 3 (Composition API) + Tailwind CSS 可以获得响应式数据绑定、组件复用、及 Tailwind 设计 token 的一致性，同时为后续功能扩展（如多标签页、撤销重做）建立良好基础。

## What Changes

- 将整个项目从裸 HTML/CSS/JS 重构为 Vue 3 (Vite 构建) 项目
- 用 Tailwind CSS 替换现有 `style.css` 自定义样式，保留同等视觉效果（深色主题、琥珀金强调色）
- 将 `state.js` 重构为 Pinia store（`useLayoutStore`），保留相同的状态字段和方法接口
- 将 canvas 渲染逻辑封装为 `<CanvasView>` 组件，保留 Canvas API 绘图（不换渲染方式）
- 将侧边面板拆分为 `<BoardSection>`、`<PieceSection>`、`<KerfSection>`、`<StatsSection>` 四个组件
- 将 `autoLayout.js` 和 `cutPath.js` 提取为纯函数 composables
- 将 TXT 导入 Modal 封装为 `<ImportModal>` 组件
- 保留所有现有功能：自动排布、锯切路径、拖拽吸附、右键菜单、保存/加载 JSON、导出 PNG

## Capabilities

### New Capabilities
- `vue3-app-shell`: Vue 3 + Vite 项目结构，入口文件、路由占位、Pinia 初始化
- `pinia-layout-store`: 将 state.js 迁移为 Pinia store，暴露相同的 boards/pieces/placements/kerfMm 状态
- `canvas-view-component`: CanvasView.vue 封装 Canvas 渲染、拖拽、缩放、右键菜单逻辑
- `side-panel-components`: BoardSection / PieceSection / KerfSection / StatsSection / ImportModal 五个侧边栏组件
- `layout-composables`: useAutoLayout / useCutPath composables 封装算法逻辑

### Modified Capabilities

## Impact

- **构建工具**: 新增 Vite，package.json 依赖（vue、pinia、@vitejs/plugin-vue、tailwindcss、autoprefixer、postcss）
- **文件结构**: 原 `src/*.js` 重组为 `src/stores/`、`src/components/`、`src/composables/`
- **样式**: `style.css` 被 Tailwind utility classes 取代，保留 CSS 变量 token 供 Canvas 绘图色彩引用
- **HTML 入口**: `index.html` 精简为 Vite 模板，挂载 `#app`
- **无后端变更**: 仍为纯静态站点，可继续用 `npx serve` 或 `vite preview` 访问
