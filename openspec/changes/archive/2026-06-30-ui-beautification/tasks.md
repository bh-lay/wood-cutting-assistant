## 1. Design Token 系统

- [x] 1.1 在 `style.css` `:root` 中定义完整 CSS 设计令牌（颜色、间距、圆角、阴影、过渡）
- [x] 1.2 将全文中 hardcode 颜色值替换为对应 CSS 变量

## 2. 字体引入

- [x] 2.1 在 `index.html` `<head>` 中添加 Google Fonts `<link>`（Inter 400/500/600 + JetBrains Mono 400）
- [x] 2.2 在 `style.css` 中将 `font-family` 改为 Inter + 系统字体栈回退
- [x] 2.3 数字/尺寸文本（碎片卡片 item-sub、stats 数字）使用 JetBrains Mono

## 3. SVG 图标替换 Emoji

- [x] 3.1 替换工具栏"自动排布"按钮的 emoji 为 SVG 闪电图标
- [x] 3.2 替换"显示锯切路径"按钮的 emoji 为 SVG 剪刀/切割图标
- [x] 3.3 替换"导出 PNG"按钮的 emoji 为 SVG 下载/图片图标
- [x] 3.4 替换"保存方案"按钮的 emoji 为 SVG 保存图标
- [x] 3.5 替换"加载方案"按钮的 emoji 为 SVG 上传/文件夹图标
- [x] 3.6 替换碎片删除按钮的 ✕ 为 SVG X 图标
- [x] 3.7 替换右键菜单中的 ↻ ✕ 为 SVG 图标

## 4. 整体色彩主题升级

- [x] 4.1 将主背景色改为深炭灰 `#0f1117`，侧边面板改为 `#161b22`
- [x] 4.2 强调色从红色 `#e94560` 改为琥珀金 `#f59e0b`，全量替换
- [x] 4.3 卡片背景改为 `#1c2333`，边框改为 `rgba(255,255,255,0.07)`
- [x] 4.4 成功色 `#22c55e`、警告色 `#f59e0b`、错误色 `#ef4444` 统一使用

## 5. 工具栏升级

- [x] 5.1 工具栏高度增加至 48px，左右 padding 20px
- [x] 5.2 应用标题旁加细竖线分隔符，字体加粗用 Inter 600
- [x] 5.3 按钮圆角 6px，padding 7px 14px，字重 500
- [x] 5.4 按钮 hover：背景从透明到琥珀金，150ms ease 过渡
- [x] 5.5 按钮 active 状态：轻微下压效果（scale 0.97）

## 6. 侧边面板升级

- [x] 6.1 分组标题左侧加 3px 琥珀金竖线装饰（border-left）
- [x] 6.2 输入框：圆角 6px，focus 时 2px 琥珀金 outline + 外发光 `box-shadow`
- [x] 6.3 "添加"按钮：渐变背景（琥珀金深→浅），hover 亮度提升
- [x] 6.4 碎片/板材卡片：hover 时 `translateY(-1px)` + 更深阴影过渡
- [x] 6.5 碎片卡片左侧色块宽度改为 4px，颜色更鲜艳（border-left: 3px）

## 7. 利用率统计升级

- [x] 7.1 百分比数字字号改为 22px，使用强调色/成功色
- [x] 7.2 进度条高度 10px，渐变色（`#22c55e` → `#f59e0b`），圆角 full
- [x] 7.3 已用面积数字使用 JetBrains Mono
- [x] 7.4 未排入警告卡片样式升级（左边线 + 黄色背景）

## 8. 右键菜单和 Toast 升级

- [x] 8.1 右键菜单：`backdrop-filter: blur(14px)` + 半透明背景 + 细白边框
- [x] 8.2 右键菜单项：hover 背景改为琥珀金，图标 + 文字对齐
- [x] 8.3 Toast：从底部滑入动画（translateY 12px→0，220ms ease-out）
- [x] 8.4 Toast 左侧加彩色状态线条（绿色=成功、黄色=警告、红色=错误）

## 9. 无障碍与交互规范

- [x] 9.1 所有可点击元素确认有 `cursor: pointer`
- [x] 9.2 添加 `@media (prefers-reduced-motion: reduce)` 规则，将所有 transition/animation 置为 0
- [x] 9.3 所有可聚焦元素添加明显 focus 样式（2px 轮廓 + 2px offset）

## 10. 视觉验证

- [x] 10.1 截图验证：工具栏、侧边面板、画布区域视觉效果符合设计意图
- [x] 10.2 验证 SVG 图标在不同按钮状态下颜色正确继承
- [x] 10.3 验证进度条动态更新后渐变效果正确显示

## 11. 物料清单 TXT 导入（用户追加需求）

- [x] 11.1 在 `index.html` 添加"导入物料清单"按钮和完整 Modal 结构
- [x] 11.2 Modal 实现毛玻璃背景、滑入动画，含标题、示例、Textarea、预览、取消/导入按钮
- [x] 11.3 在 `app.js` 实现 TXT 解析器（`parseTxtLine`）：支持 `宽x高 [数量] [标签]` 格式，`#` 注释，容错
- [x] 11.4 实时预览解析结果（有效条数 / 错误行数）
- [x] 11.5 点击"导入"批量添加碎片，关闭 Modal，显示成功 Toast
- [x] 11.6 支持 Esc 键和点击背景关闭 Modal
