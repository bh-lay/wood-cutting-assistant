## Context

当前项目为单页纯静态站点，所有逻辑集中在 `index.html`、`style.css` 和 `src/*.js` 中，共约 1500 行代码。状态管理通过全局 `state` 对象实现，Canvas 渲染与 DOM 事件混合在 `canvas.js` 中。项目不使用任何构建工具。

重构目标：引入 Vite + Vue 3 + Pinia + Tailwind CSS，实现组件化拆分，保留所有现有功能，保持视觉效果一致。

## Goals / Non-Goals

**Goals:**
- 引入 Vite 构建工具，支持 HMR 和现代 ES 模块
- 用 Vue 3 Composition API 拆分 UI 组件
- 用 Pinia 替代全局 `state` 对象
- 用 Tailwind utility classes 替代 `style.css`（保留深色主题、琥珀金调色板）
- 算法逻辑（guillotine、cutPath）迁移为纯函数 composables
- Canvas 渲染保留 Canvas 2D API，封装为 `<CanvasView>` 组件
- 所有现有功能（拖拽、吸附、右键菜单、锯切路径、保存/加载/导出）完整保留

**Non-Goals:**
- 不引入 Vue Router（单页面无需路由）
- 不改变 Canvas 渲染方式（不换 SVG/WebGL）
- 不修改算法逻辑（guillotine BSSF 保持不变）
- 不增加新功能（纯重构）
- 不部署上线（仍为本地静态站点）

## Decisions

### D1: 构建工具选 Vite
**决策**: 使用 Vite 5 + `@vitejs/plugin-vue`。  
**理由**: 官方推荐，启动速度快，与 Vue 3 + Tailwind 集成成熟，zero-config 即可用。  
**备选**: webpack — 配置复杂，不必要。

### D2: 状态管理选 Pinia
**决策**: 用 `useLayoutStore` 替代全局 `state` 对象，保持相同字段结构。  
**理由**: Pinia 是 Vue 3 官方推荐，API 简洁，与 Composition API 无缝集成，devtools 支持好。  
**备选**: Vuex 4 — 模板代码多，Pinia 已是事实标准。

### D3: Canvas 渲染保持 Canvas 2D API
**决策**: `<CanvasView>` 组件通过 `ref` 获取 canvas 元素，渲染逻辑从 `canvas.js` 平移过来，用 `watch`/`onMounted` 触发 render。  
**理由**: 现有 Canvas 渲染代码成熟稳定，换渲染方式风险高且无收益。Vue 响应式只管理状态，canvas 绘图仍是命令式。  
**备选**: 换 Konva.js — 引入新依赖，重写成本高。

### D4: Tailwind 配置保留设计 token
**决策**: 在 `tailwind.config.js` 中扩展 `colors`，将 `--color-accent: #f59e0b` 等 CSS 变量对应到 Tailwind 别名（`amber-500` 已是原值，直接用），保留 `@layer base` 中的 CSS 变量供 Canvas 绘图色彩引用。  
**理由**: Tailwind 默认调色板已包含所需颜色，`bg-amber-500`、`text-green-400` 等直接可用，无需额外配置。

### D5: 组件结构
```
src/
  App.vue                 # 顶层布局：Toolbar + SidePanel + CanvasView
  components/
    Toolbar.vue
    SidePanel.vue
    BoardSection.vue
    PieceSection.vue
    KerfSection.vue
    StatsSection.vue
    ImportModal.vue
    CanvasView.vue
  stores/
    layout.js             # useLayoutStore (Pinia)
  composables/
    useAutoLayout.js      # runAutoLayout()
    useCutPath.js         # generateCutLines()
  main.js
```

## Risks / Trade-offs

- **[风险] Canvas 事件与 Vue 生命周期时序** → 在 `onMounted` 后初始化 canvas 监听器，`onUnmounted` 清理，避免内存泄漏
- **[风险] Pinia store 与 Canvas 渲染的响应式同步** → 用 `watch(() => store.placements, render, { deep: true })` 驱动重绘，避免手动调用 `render()`
- **[取舍] Tailwind purge 可能裁掉动态类名** → 在 `tailwind.config.js` 的 `safelist` 中保留动态生成的颜色类（碎片色块）
- **[风险] 全量重构工作量大** → 按组件逐个迁移，每步可独立验证；保留原文件直到同等功能确认正常

## Migration Plan

1. 初始化 Vite 项目，配置 Vue 3 + Tailwind + Pinia
2. 迁移 `state.js` → Pinia store（无 UI 依赖，最先迁移）
3. 迁移算法 composables（纯函数，无依赖）
4. 构建 `<CanvasView>` 组件，验证渲染和交互
5. 逐个构建侧边栏组件，接入 store
6. 组合为 `App.vue`，验证完整功能
7. 更新 `.claude/launch.json` 改为 `vite` 开发服务器

**回滚**: 原文件不删除直到全部验证通过，回滚即切换 `index.html` 入口。

## Open Questions

- Tailwind 对 Canvas 内部绘图无效，canvas 内文字/颜色仍需硬编码或从 CSS 变量读取 — 方案：`getComputedStyle(document.documentElement).getPropertyValue('--color-accent')` 在 store 初始化时读一次。
