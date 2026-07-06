## ADDED Requirements

### Requirement: CSS Design Token 系统
系统 SHALL 在 `style.css` 的 `:root` 中定义完整的设计令牌，覆盖颜色、间距、圆角、阴影、过渡时长。

#### Scenario: 颜色令牌覆盖所有层级
- **WHEN** 查看 `:root` CSS 变量声明
- **THEN** 包含 `--color-bg-base`、`--color-bg-panel`、`--color-bg-card`、`--color-accent`、`--color-text-primary`、`--color-text-muted` 等完整色彩层级

#### Scenario: 间距令牌基于 4px 单位
- **WHEN** 布局中使用间距
- **THEN** 所有间距值均为 `--space-1`(4px) 到 `--space-8`(32px) 的倍数

### Requirement: SVG 图标替换 Emoji
系统 SHALL 在工具栏和按钮中使用内联 SVG 图标（16×16，`currentColor`），不使用 emoji 字符。

#### Scenario: 工具栏按钮包含 SVG 图标
- **WHEN** 渲染工具栏按钮
- **THEN** 每个按钮包含一个 `<svg>` 元素，图标颜色继承 `currentColor`，尺寸为 16×16

#### Scenario: 无 emoji 字符出现在按钮中
- **WHEN** 检查所有按钮的文本内容
- **THEN** 不存在 emoji Unicode 字符（如 ⚡ ✂️ 📷 等）

### Requirement: 平滑交互过渡
所有可交互元素 SHALL 在 hover/focus/active 状态变化时应用 150-300ms ease 过渡，且遵从 `prefers-reduced-motion`。

#### Scenario: 按钮 hover 有过渡动画
- **WHEN** 鼠标悬停在按钮上
- **THEN** 背景色和颜色变化在 150ms 内完成，无突变

#### Scenario: 减少动态偏好下关闭过渡
- **WHEN** 用户系统设置了 `prefers-reduced-motion: reduce`
- **THEN** 所有 transition/animation 持续时间降为 0 或极短

### Requirement: 焦点状态可见性
所有可聚焦元素 SHALL 在键盘导航时显示清晰的 2px outline focus 样式。

#### Scenario: 输入框获得焦点
- **WHEN** 用户通过 Tab 键聚焦到输入框
- **THEN** 输入框显示 `outline: 2px solid var(--color-accent)` + `outline-offset: 2px`

### Requirement: 利用率统计升级
利用率统计区域 SHALL 显示渐变动画进度条和大号百分比数字，提升数据可读性。

#### Scenario: 进度条渐变显示
- **WHEN** 存在板材排布数据
- **THEN** 进度条使用从强调色到互补色的线性渐变，高度 10px，圆角 5px

#### Scenario: 百分比数字突出显示
- **WHEN** 渲染利用率统计
- **THEN** 百分比数字字号不小于 20px，使用强调色或成功色

### Requirement: 毛玻璃右键菜单
右键上下文菜单 SHALL 使用 `backdrop-filter: blur(12px)` 毛玻璃效果和细边框（1px 半透明白色）。

#### Scenario: 右键菜单毛玻璃效果
- **WHEN** 用户右键点击画布上的碎片
- **THEN** 上下文菜单背景呈现模糊透明效果，而非实色背景

### Requirement: Toast 通知滑入动画
Toast 通知 SHALL 从底部滑入（translateY 从 12px 到 0），持续 220ms ease-out。

#### Scenario: Toast 显示时有滑入动画
- **WHEN** 系统显示 toast 通知
- **THEN** toast 从底部向上滑入，动画时长 220ms
