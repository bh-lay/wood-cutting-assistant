## Why

当前拼板优化器界面使用了基础的 CSS 样式，视觉层次不够清晰，emoji 充当图标（违反无障碍规范），交互反馈（hover、focus、transition）不够精致。通过应用 UI UX Pro Max 设计系统，将界面提升为专业工具级别的视觉体验，提高用户信任感和操作效率。

## What Changes

- 用 SVG 图标（Lucide/Heroicons 风格）替换所有 emoji 图标
- 引入精心设计的色彩系统：工业工具风 + 木工温暖感的混合主题
  - 主背景：深炭灰 `#0f1117` / `#161b22`
  - 侧边板：`#1c2333`
  - 强调色：琥珀金 `#f59e0b`（取代红色 `#e94560`），配合木纹暖色
  - 功能色：成功 `#22c55e`，警告 `#f59e0b`，错误 `#ef4444`
- 升级字体：主 UI 用 `Inter`（系统字体栈），数字/尺寸标注用 `JetBrains Mono` 等宽字体
- 重设计 **工具栏**：图标 + 文字按钮，按钮带 150ms 平滑 hover 过渡，圆角 6px
- 重设计 **侧边面板**：
  - 分组标题加左侧彩色线条装饰
  - 表单输入框：清晰 focus 高亮（2px 边框 + 外发光）
  - 碎片卡片：左侧色块、悬停微升效果（translateY -1px + 加深阴影）
- 重设计 **利用率统计**：渐变进度条 + 数字大字突出显示
- 右键 **上下文菜单**：毛玻璃效果（backdrop-filter blur）
- **Toast 通知**：图标 + 文字，从底部滑入动画
- 整体间距规范化：使用 4px 基础单位的间距系统（8/12/16/24/32px）
- 所有可点击元素添加 `cursor-pointer`
- 所有动画尊重 `prefers-reduced-motion`
- 焦点状态：`outline: 2px solid #f59e0b` + `outline-offset: 2px`

## Capabilities

### New Capabilities

### Modified Capabilities

- `layout-canvas`: Canvas 画布背景改为深炭格子纹（grid dots 保留但颜色优化）
- `board-setup`: 表单输入和大板材卡片视觉升级
- `piece-management`: 碎片卡片 UI 升级，颜色条更醒目
- `layout-export`: 工具栏按钮组视觉升级

## Impact

- 仅修改 `style.css` 和 `index.html`（可能微调），不涉及任何 JS 逻辑
- 引入 Google Fonts（Inter + JetBrains Mono）via `<link>` — 无额外依赖
- 破坏性变更：无（纯样式升级）
