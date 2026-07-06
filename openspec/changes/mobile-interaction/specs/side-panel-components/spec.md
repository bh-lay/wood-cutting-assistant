## MODIFIED Requirements

### Requirement: Side panel layout mode
侧边栏 SHALL 支持两种模式：桌面模式（fixed 悬浮于画布左侧）和移动模式（抽屉，默认收起，由外部 `open` prop 控制）。模式由父组件根据断点传入。

#### Scenario: Desktop mode renders as floating panel
- **WHEN** `isMobile` 为 false
- **THEN** 侧边栏以 `position:fixed; left:8px` 常驻显示，不遮挡画布主体

#### Scenario: Mobile mode renders as drawer
- **WHEN** `isMobile` 为 true 且 `open` 为 false
- **THEN** 侧边栏 `transform:translateX(-100%)` 收起，不占据布局空间

#### Scenario: Drawer opens with animation
- **WHEN** `isMobile` 为 true 且 `open` 变为 true
- **THEN** 侧边栏以 CSS transition 滑入，显示半透明遮罩
