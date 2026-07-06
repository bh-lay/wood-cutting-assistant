# side-panel-components Spec

## Purpose

Vue 3 side panel components (BoardSection, PieceSection, KerfSection, StatsSection, ImportModal) for managing boards, pieces, kerf settings, layout stats, and bulk import.

## Requirements

### Requirement: BoardSection 组件
`<BoardSection>` SHALL 渲染大板材添加表单（宽/高输入框 + 添加按钮）和已添加板材列表（含删除按钮），所有操作通过 `useLayoutStore` 完成。

#### Scenario: 添加板材
- **WHEN** 填写宽高并点击"添加大板材"
- **THEN** store 中新增板材，列表即时更新

#### Scenario: 删除板材
- **WHEN** 点击板材列表中某条目的删除按钮
- **THEN** 该板材及其所有 placements 从 store 中移除

### Requirement: PieceSection 组件
`<PieceSection>` SHALL 渲染碎片添加表单（宽/高/数量/标签）、"添加碎片"按钮、"导入物料清单"按钮，以及碎片列表（含数量编辑和删除）。

#### Scenario: 导入按钮打开 Modal
- **WHEN** 点击"导入物料清单"
- **THEN** ImportModal 显示

### Requirement: KerfSection 组件
`<KerfSection>` SHALL 渲染锯切线宽度数字输入框，默认值为 `store.kerfMm`（3mm），range 0–10，step 0.5，change 时更新 store。

#### Scenario: 修改 kerf 值
- **WHEN** 将输入框值改为 5
- **THEN** `store.kerfMm === 5`

### Requirement: StatsSection 组件
`<StatsSection>` SHALL 渲染每块板材的利用率百分比、进度条（绿→琥珀金渐变）、已用面积，以及未排入碎片警告卡片。

#### Scenario: 利用率显示
- **WHEN** 板材有 placements 数据
- **THEN** 百分比、进度条、面积数值正确显示

### Requirement: ImportModal 组件
`<ImportModal>` SHALL 实现 TXT 批量导入弹窗：textarea 输入、实时解析预览（有效行数/错误行数）、导入/取消按钮、Esc 关闭、点击背景关闭。

#### Scenario: 解析有效行
- **WHEN** 在 textarea 输入 `300x500 2 侧板`
- **THEN** 预览显示"1 条有效"

#### Scenario: 导入并关闭
- **WHEN** 点击"导入"按钮
- **THEN** 碎片批量添加到 store，Modal 关闭，Toast 提示成功
