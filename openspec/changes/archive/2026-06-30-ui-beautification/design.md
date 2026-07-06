## Context

当前 `style.css` 约 230 行，使用单一深蓝主题 (`#1a1a2e`) + 红色强调 (`#e94560`)，emoji 充当图标，按钮和卡片样式偏基础。目标是在不改动任何 JS 的前提下，通过重写 CSS + 微调 HTML 结构（仅限图标 SVG 内联）来达到专业工具级视觉品质。

参考设计方向：**Dark Professional Tool UI** — 结合工业工具的精准感和木工工艺的温暖质感，参照 Figma、Linear、Vercel 等工具的 UI 规范。

## Goals / Non-Goals

**Goals:**
- 替换 emoji 为内联 SVG 图标（Lucide 风格，20×20）
- 建立完整 CSS 自定义属性（Design Token）系统
- 升级所有交互状态（hover/focus/active）至 150-300ms 平滑过渡
- 改善视觉层次：工具栏 > 面板标题 > 卡片 > 表单
- 利用率进度条升级为渐变动画条
- 毛玻璃右键菜单、滑入 Toast 动画

**Non-Goals:**
- 不修改任何 JS 逻辑
- 不引入构建工具或 npm 依赖
- 不改变页面整体布局结构（三栏保持不变）
- 不支持浅色主题切换（保持深色）

## Decisions

### D1: Design Token 通过 CSS 自定义属性实现

在 `:root` 中统一声明所有颜色、间距、圆角、阴影，避免 hardcode 散落在各处。命名规范：`--color-bg-*`、`--color-text-*`、`--color-accent-*`、`--space-*`、`--radius-*`。

### D2: 强调色改为琥珀金 `#f59e0b`

原红色 `#e94560` 偏警告/危险语义。木工拼板工具语境下，琥珀金更贴合"木材/工艺/精准"的行业感，且与木纹棕色（画布上的板材）形成自然呼应，而非对比冲突。

### D3: SVG 图标内联到 HTML

不引入图标字体库（增加请求）；使用内联 SVG `<svg>` 标签，可通过 CSS `currentColor` 继承颜色，天然支持高 DPI，无需额外 CDN 依赖。图标尺寸统一 16×16（工具栏按钮）。

### D4: 字体通过 `<link>` 引入 Google Fonts

仅加载两个字重：`Inter` 400/500/600，`JetBrains Mono` 400。作为数字/尺寸标注的等宽字体，JetBrains Mono 可以让 "2440×1220mm" 这类尺寸文字更易读。

## Risks / Trade-offs

- **[Google Fonts 离线]** 在无网络环境下字体降级为系统字体 → 通过 `font-display: swap` + 系统字体栈兜底缓解
- **[SVG 内联增加 HTML 体积]** 约增加 ~2KB → 可接受，静态页面无性能影响
- **[CSS 变量兼容性]** IE 不支持 → 项目目标浏览器为 Chrome/Edge/Firefox 最新版，无影响

## Migration Plan

1. 备份现有 `style.css`（已在 git 中）
2. 全量重写 `style.css`，保持所有 CSS 类名不变（仅新增，不删除已有选择器）
3. 修改 `index.html` 中的 emoji 文字为内联 SVG，添加 Google Fonts `<link>`
4. 浏览器刷新验证，无需构建步骤

## Open Questions

- 无
