## Context

当前布局：`App.vue` 使用 `flex-col`，Toolbar 占顶部固定高度，`flex-row` 内 SidePanel + CanvasView 并排。CanvasView 中 canvas 铺满容器。fitView 用容器的 `getBoundingClientRect()` 计算缩放。

## Goals / Non-Goals

**Goals:**
- canvas 全屏，UI 浮层不占文档流
- fitView 留白与浮层对齐
- 噪点纹理增强视觉质感
- 利用率统计移至右下角 overlay

**Non-Goals:**
- 响应式/移动端适配
- 深色/浅色主题切换
- 统计 overlay 的动画过渡

## Decisions

**1. 布局策略：canvas 全屏 + fixed 浮层**

`App.vue` 改为：canvas 作为全屏底层（`position: fixed; inset: 0`），Toolbar、SidePanel、StatsOverlay 均为 `position: fixed` 叠加层。不再需要 flex 布局分割空间。

替代方案：保留 flex 但调整尺寸 → 无法让 canvas 真正全屏，且 fitView 计算需要额外补偿。

**2. fitView 留白硬编码为设计规范值**

```js
const FIT_PAD = { top: 120, right: 60, bottom: 60, left: 300 }
```

`fitView()` 改为：
```js
const usableW = rect.width  - FIT_PAD.left - FIT_PAD.right
const usableH = rect.height - FIT_PAD.top  - FIT_PAD.bottom
const s = Math.min(usableW / tw, usableH / th, 2)
view.offsetX = FIT_PAD.left + (usableW - tw * s) / 2
view.offsetY = FIT_PAD.top  + (usableH - th * s) / 2
```

**3. 噪点纹理：离屏 canvas 预生成 + createPattern**

启动时生成一次 256×256 离屏 canvas，随机填入极低 alpha 的白色像素（覆盖率 ~3%，alpha ~10/255）。用 `ctx.createPattern(offscreen, 'repeat')` 作为背景 fillStyle，每帧 `fillRect(0,0,cw,ch)` 填充。

替代方案：CSS background-image + SVG filter → 无法随 canvas DPR 正确缩放。

**4. 利用率统计：Vue 组件 fixed overlay**

从 SidePanel 中提取统计部分，新建 `StatsOverlay.vue`，`position: fixed; bottom: 24px; right: 24px`，只在有 placements 时渲染（`v-if`）。样式与 navbar/sidebar 一致：`backdrop-filter: blur(14px)`，背景 `rgba(15,17,23,0.75)`。

**5. Toolbar / SidePanel 透明度**

两者已有 Tailwind 深色背景类。改为 `position: fixed`，背景改用 `rgba(15,17,23,0.8)` + `backdrop-filter: blur(16px) saturate(160%)`，border 保留但降低对比。

## Risks / Trade-offs

- [fixed 浮层遮挡内容] → fitView 留白保证内容始终在可见区域内，用户缩放后可能超出，属于正常操作
- [噪点 canvas 内存] → 256×256 = 65536 像素，约 256KB，可忽略
- [SidePanel 内容溢出滚动] → SidePanel fixed 后需设 `overflow-y: auto; max-height: 100vh`，否则内容过多时不可滚动
