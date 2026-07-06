## ADDED Requirements

### Requirement: Sidebar drawer on mobile
在宽度 <768px 的设备上，侧边栏 SHALL 默认收起，以抽屉形式从左侧滑入，通过悬浮按钮控制。

#### Scenario: Sidebar hidden by default on mobile
- **WHEN** 页面在宽度 <768px 的设备上加载
- **THEN** 侧边栏不占据屏幕空间，画布填满除导航栏以外的全部区域

#### Scenario: FAB opens sidebar drawer
- **WHEN** 用户点击屏幕左下角的悬浮菜单按钮
- **THEN** 侧边栏从左侧滑入，背景出现半透明遮罩

#### Scenario: Backdrop closes sidebar
- **WHEN** 侧边栏展开时用户点击遮罩区域
- **THEN** 侧边栏滑出收起，遮罩消失

### Requirement: Compact toolbar on mobile
在宽度 <768px 的设备上，导航栏 SHALL 只显示 logo、「自动排布」按钮，隐藏其余操作按钮。

#### Scenario: Toolbar collapses on narrow screen
- **WHEN** 屏幕宽度 <768px
- **THEN** 「加载方案」「保存方案」「导出 PNG」按钮不可见

#### Scenario: Hidden actions accessible via sidebar
- **WHEN** 侧边栏抽屉在移动端打开
- **THEN** 顶部提供「加载方案」「保存方案」「导出 PNG」操作入口

### Requirement: Touch target minimum size
所有可交互控件（按钮、±输入框按钮、删除按钮）SHALL 在触控设备上触控目标不小于 44×44px。

#### Scenario: NumInput buttons meet touch target
- **WHEN** 应用在触控设备上渲染
- **THEN** NumInput 的 − 和 + 按钮可点击区域 ≥44×44px

#### Scenario: Icon buttons meet touch target
- **WHEN** 应用在触控设备上渲染
- **THEN** 侧边栏列表中的删除按钮可点击区域 ≥44×44px
