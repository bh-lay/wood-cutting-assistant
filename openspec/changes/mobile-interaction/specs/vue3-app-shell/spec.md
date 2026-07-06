## MODIFIED Requirements

### Requirement: App shell breakpoint detection
App shell SHALL 通过 ResizeObserver 监测根容器宽度，宽度 <768px 时设置 `isMobile=true`，并通过 Vue provide 向子组件注入该值。

#### Scenario: isMobile true on narrow viewport
- **WHEN** 根容器宽度变为 <768px
- **THEN** `isMobile` 响应式变量更新为 true，所有消费该值的子组件触发重渲染

#### Scenario: isMobile false on wide viewport
- **WHEN** 根容器宽度 ≥768px
- **THEN** `isMobile` 为 false，布局恢复桌面模式

#### Scenario: data-mobile attribute reflects state
- **WHEN** `isMobile` 变化
- **THEN** `<html>` 元素的 `data-mobile` 属性同步更新，供 CSS 选择器使用
