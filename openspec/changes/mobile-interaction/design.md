## Context

应用目前使用 `mousedown/mousemove/mouseup` 处理画布交互，CSS 布局为固定像素（侧边栏 292px fixed、导航 48px fixed），完全不响应屏幕尺寸。触控设备上：①鼠标事件不触发；②侧边栏默认占据屏幕左侧大量空间；③小按钮无法精确点击。

## Goals / Non-Goals

**Goals:**
- 画布支持 touch/pen/mouse 统一的 Pointer Events，包括 pinch-to-zoom 和拖拽
- 侧边栏在窄屏（<768px）变为滑入式抽屉，通过 FAB 按钮控制
- 导航栏在窄屏隐藏非核心按钮，只保留「自动排布」和菜单入口
- 所有可交互元素触控目标 ≥44×44px

**Non-Goals:**
- 原生 App（iOS/Android）适配
- 横竖屏自动重排布局（仅响应宽度断点）
- 触控设备上的多指手势超过 2 指

## Decisions

### 1. Pointer Events API 替代 Mouse Events
使用 `pointerdown/pointermove/pointerup/pointercancel` 统一处理鼠标、触控、笔。在 canvas 上调用 `setPointerCapture` 保证拖拽不丢失。pinch-to-zoom 通过跟踪两个活跃 pointer 的距离变化实现，不依赖 `GestureEvent`（仅 Safari 支持）。

**Alternatives considered:** `touchstart/touchmove` — 需要与鼠标事件并存，代码冗余且容易出现重复触发。

### 2. 断点检测用 ResizeObserver + CSS custom property
在 `App.vue` 的 root 容器上挂载 ResizeObserver，宽度 <768px 设为 `isMobile=true`，通过 Vue provide/inject 或 prop 传递。同时在 `<html>` 写入 `data-mobile` 属性供 CSS 使用，避免 JS/CSS 状态不同步。

**Alternatives considered:** `window.matchMedia` — 无法感知容器宽度变化（嵌入场景），ResizeObserver 更通用。

### 3. 侧边栏抽屉用 CSS transform + backdrop
移动端侧边栏改为 `position:fixed; transform:translateX(-100%)` 收起，`transform:translateX(0)` 展开，用 CSS transition 动画。backdrop 用 `<div>` 半透明遮罩，点击关闭。不引入新的动画库。

### 4. 导航栏最小化策略
窄屏下隐藏「加载方案」「保存方案」「导出 PNG」，只保留 logo + 「自动排布」，其余功能通过侧边栏顶部的操作区域访问（随抽屉打开可见）。

## Risks / Trade-offs

- **[风险] Pointer capture 在部分 Android 浏览器有 bug** → 降级到 touch events 检测，若 `setPointerCapture` 抛出则 catch 并忽略
- **[风险] pinch 与 scroll 手势冲突** → canvas 元素加 `touch-action: none`，阻止浏览器默认滚动/缩放
- **[取舍] 导航栏隐藏功能** → 隐藏的功能仍可通过侧边栏抽屉内的顶部操作区访问，功能不丢失，只是入口调整

## Open Questions

- 侧边栏抽屉默认是否需要「滑动打开」手势（从屏幕左边缘向右滑）？暂时不做，只用按钮。
