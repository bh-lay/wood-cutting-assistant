## 1. 项目脚手架

- [x] 1.1 在项目根目录执行 `npm create vite@latest . -- --template vue`，初始化 Vite + Vue 3 项目（覆盖 `index.html`、`package.json`）
- [x] 1.2 安装依赖：`npm install pinia`，`npm install -D tailwindcss postcss autoprefixer`，执行 `npx tailwindcss init -p`
- [x] 1.3 配置 `tailwind.config.js`：`content` 包含 `./index.html`、`./src/**/*.{vue,js}`
- [x] 1.4 创建 `src/style.css`，写入 `@tailwind base/components/utilities`，并在 `main.js` 中 import
- [x] 1.5 在 `@layer base` 中写入原 `:root` CSS 变量（`--color-bg-base`、`--color-accent` 等），供 Canvas 绘图读取
- [x] 1.6 配置 `vite.config.js` 端口为 3456，更新 `.claude/launch.json` 改为 `npm run dev`

## 2. Pinia Store

- [x] 2.1 创建 `src/stores/layout.js`，定义 `useLayoutStore`，迁移 `state.js` 中的所有字段和方法
- [x] 2.2 将 `BOARD_GAP_MM = 50` 作为 store 内常量导出
- [x] 2.3 迁移 `serialize()` / `deserialize()` 方法，确保 `kerfMm` 含 `?? 3` 回退
- [x] 2.4 在 `main.js` 中 `app.use(createPinia())`

## 3. Layout Composables

- [x] 3.1 创建 `src/composables/useAutoLayout.js`，将 `guillotineSplit`、`guillotineLayout`、12 种策略逻辑从 `autoLayout.js` 原样迁移，改为从 store import 状态
- [x] 3.2 创建 `src/composables/useCutPath.js`，将 `generateCutLines` 从 `cutPath.js` 迁移，改为从 store import

## 4. CanvasView 组件

- [x] 4.1 创建 `src/components/CanvasView.vue`，template 中包含 `<canvas ref="canvasEl">` 和右键菜单 `<div>`
- [x] 4.2 迁移 `canvas.js` 中的坐标辅助函数（`worldToScreen`、`screenToWorld`）和 `view`、`drag`、`pan`、`snapGuides` 响应式变量
- [x] 4.3 迁移 `drawBoard`、`drawPlacement`、`drawCutPaths`、`drawGridDots` 绘图函数
- [x] 4.4 迁移 `computeSnap`、`getPlacementAt`、`getBoardAt` 辅助函数
- [x] 4.5 在 `onMounted` 中注册所有 canvas 事件监听器（mousedown/mousemove/mouseup/mouseleave/wheel/contextmenu/keydown/keyup），`onUnmounted` 移除
- [x] 4.6 用 `watch` 监听 `store.placements`、`store.boards`、`store.showCutPath` 变化，自动调用 `render()`（`{ deep: true }`）
- [x] 4.7 注册 `ResizeObserver` 监听容器尺寸，调用 `resizeCanvas()`
- [x] 4.8 通过 `defineExpose` 暴露 `fitView()` 方法供父组件调用
- [x] 4.9 右键菜单改为 Vue 模板渲染（`v-show` + `@click` 处理旋转/删除），迁移 `cm-rotate`、`cm-remove` 逻辑
- [x] 4.10 迁移 `flashConflict` 冲突闪烁效果

## 5. 侧边栏组件

- [x] 5.1 创建 `src/components/BoardSection.vue`：宽/高输入、添加按钮、板材列表（删除按钮），接入 store
- [x] 5.2 创建 `src/components/PieceSection.vue`：四字段表单、添加/导入按钮、碎片列表（数量编辑、删除），emit `open-import`
- [x] 5.3 创建 `src/components/KerfSection.vue`：数字输入绑定 `store.kerfMm`，step 0.5，range 0–10
- [x] 5.4 创建 `src/components/StatsSection.vue`：利用率百分比（22px 加粗）、进度条（绿→琥珀金渐变）、面积、未排入警告
- [x] 5.5 创建 `src/components/ImportModal.vue`：毛玻璃弹窗、textarea、实时预览解析结果、导入/取消按钮、Esc 关闭、背景点击关闭
- [x] 5.6 迁移 `parseTxtLine` 解析函数到 ImportModal 或独立 util 文件

## 6. Toolbar 和 SidePanel 组件

- [x] 6.1 创建 `src/components/Toolbar.vue`：标题、自动排布、锯切路径切换、导出 PNG、保存/加载 JSON 五个按钮，迁移对应逻辑
- [x] 6.2 迁移 `showToast` 到 Toolbar 或全局 composable（`useToast`），Toast DOM 渲染改为 Vue 模板
- [x] 6.3 创建 `src/components/SidePanel.vue`：组合 BoardSection / PieceSection / KerfSection / StatsSection，传递 ImportModal 开关状态

## 7. App.vue 和主入口

- [x] 7.1 创建 `src/App.vue`：三栏布局（Tailwind flex/grid），组合 Toolbar + SidePanel + CanvasView + ImportModal
- [x] 7.2 迁移保存/加载 JSON 逻辑到 Toolbar（含加载后同步 kerf 输入值、调用 `canvasView.fitView()`）
- [x] 7.3 迁移导出 PNG 逻辑到 Toolbar

## 8. 样式完整性

- [x] 8.1 用 Tailwind utility classes 重写 SidePanel 样式（深色背景、琥珀金强调色、输入框 focus ring、卡片 hover）
- [x] 8.2 用 Tailwind 重写 Toolbar 样式（按钮 hover/active 效果）
- [x] 8.3 用 Tailwind 重写 ImportModal 样式（backdrop-blur、滑入动画）
- [x] 8.4 为 `safelist` 添加动态碎片颜色类（或改用内联 style 绑定颜色）
- [x] 8.5 验证所有 SVG 图标在各按钮状态下颜色正确继承

## 9. 功能验证

- [x] 9.1 验证自动排布：12 策略多轮运行，利用率显示正确
- [x] 9.2 验证拖拽：吸附对齐辅助线显示，碎片冲突回滚
- [x] 9.3 验证右键旋转：旋转成功/越界/重叠三种情形
- [x] 9.4 验证保存/加载 JSON：kerf 值随文件保存和恢复
- [x] 9.5 验证锯切路径显示：通切线（黄色）和非通切线（橙色）带编号圆圈
- [x] 9.6 验证 TXT 导入：多格式分隔符、注释行、批量添加
- [x] 9.7 验证导出 PNG：canvas 内容正确输出为图片
