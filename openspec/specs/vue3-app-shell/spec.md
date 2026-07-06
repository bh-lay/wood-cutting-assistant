# vue3-app-shell Spec

## Purpose

Vue 3 application shell built with Vite 5 and Tailwind CSS v3, providing the top-level layout structure (Toolbar, SidePanel, CanvasView).

## Requirements

### Requirement: Vite 项目初始化
项目 SHALL 使用 Vite 5 作为构建工具，入口为 `index.html`，挂载点为 `<div id="app">`，通过 `main.js` 创建 Vue 应用并挂载 Pinia。

#### Scenario: 开发服务器启动
- **WHEN** 执行 `npm run dev`
- **THEN** Vite 在 localhost:3456 启动，浏览器可访问应用，HMR 正常工作

#### Scenario: 生产构建
- **WHEN** 执行 `npm run build`
- **THEN** `dist/` 目录生成，`index.html` + 静态资源可直接用 `npx serve dist` 访问

### Requirement: Tailwind CSS 集成
项目 SHALL 集成 Tailwind CSS v3，通过 `postcss.config.js` 和 `tailwind.config.js` 配置，`src/style.css` 包含 `@tailwind base/components/utilities` 指令。

#### Scenario: Tailwind utility class 生效
- **WHEN** 组件使用 `class="bg-amber-500 text-white"` 等 utility class
- **THEN** 样式正确应用，无样式丢失

#### Scenario: 深色主题 CSS 变量可用
- **WHEN** Canvas 绘图代码通过 `getComputedStyle` 读取 `--color-accent`
- **THEN** 返回正确的琥珀金颜色值 `#f59e0b`

### Requirement: App.vue 顶层布局
`App.vue` SHALL 实现三栏布局：顶部 Toolbar（48px 高）、左侧 SidePanel（固定宽 280px，可滚动）、右侧 CanvasView（占满剩余空间）。

#### Scenario: 布局渲染
- **WHEN** 应用加载完成
- **THEN** 三栏布局正确显示，侧边栏可独立滚动，Canvas 区域充满右侧空间
