## 1. 断点检测与全局状态

- [x] 1.1 在 `App.vue` 根容器上挂载 ResizeObserver，宽度 <768px 时设 `isMobile=true`
- [x] 1.2 通过 `provide('isMobile', isMobile)` 向子组件注入响应式断点值
- [x] 1.3 宽度变化时同步更新 `<html data-mobile>` 属性

## 2. 画布 Pointer Events 改造

- [x] 2.1 将 `CanvasView.vue` 的 `mousedown/mousemove/mouseup/mouseleave` 替换为 `pointerdown/pointermove/pointerup/pointercancel`
- [x] 2.2 在 `pointerdown` 时调用 `canvas.setPointerCapture(e.pointerId)`，确保拖拽不丢失
- [x] 2.3 canvas 元素添加 `touch-action: none` CSS，阻止浏览器默认触控行为
- [x] 2.4 在 `onPointerdown` 中跟踪活跃 pointer 列表（`activePointers Map`）

## 3. Pinch-to-zoom 与双指平移

- [x] 3.1 当活跃 pointer 数量 == 2 时进入 pinch/pan 模式，记录初始两指距离和中点
- [x] 3.2 `onPointermove` 中计算新距离，换算为 scale delta，以两指中点为中心更新 `view.scale`
- [x] 3.3 同时计算两指中点位移，更新 `view.offsetX/Y` 实现双指平移
- [x] 3.4 第二个 pointer 抬起时退出 pinch 模式，不触发碎片放置逻辑

## 4. 侧边栏抽屉模式

- [x] 4.1 `SidePanel.vue` 通过 `inject('isMobile')` 获取断点，切换 fixed 悬浮 vs 抽屉样式
- [x] 4.2 添加 `open` prop，移动端抽屉展开/收起由 `transform: translateX` + CSS transition 控制
- [x] 4.3 展开时在画布区域渲染半透明遮罩 `<div>`，点击触发关闭事件
- [x] 4.4 在 `App.vue` 维护 `sidebarOpen` 状态，连接 FAB 按钮和遮罩关闭事件

## 5. 悬浮菜单按钮（FAB）

- [x] 5.1 移动端在屏幕左下角添加 FAB 按钮（菜单图标），仅 `isMobile` 时显示
- [x] 5.2 点击 FAB 切换 `sidebarOpen`；侧边栏展开时 FAB 变为关闭图标

## 6. 导航栏移动端精简

- [x] 6.1 `Toolbar.vue` 通过 `inject('isMobile')` 在窄屏隐藏「加载方案」「保存方案」「导出 PNG」
- [x] 6.2 在侧边栏抽屉顶部区域添加这三个操作的入口（仅移动端显示）

## 7. 触控目标尺寸

- [x] 7.1 `NumInput.vue` 的 − / + 按钮在移动端最小尺寸改为 44×44px
- [x] 7.2 侧边栏列表删除按钮在移动端触控区域扩展为 44×44px（padding 补足）

## 8. 操作提示文案适配

- [x] 8.1 操作提示文字在触控设备上显示手势版本：「双指缩放 · 双指平移 · 拖拽移动碎片 · 长按旋转」
