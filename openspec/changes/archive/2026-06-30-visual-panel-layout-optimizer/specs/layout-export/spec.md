## ADDED Requirements

### Requirement: 导出排布图为 PNG
系统 SHALL 允许用户将当前画布内容导出为 PNG 图片文件，导出图包含大板材轮廓、碎片排布和标签，分辨率不低于 150 DPI。

#### Scenario: 成功导出 PNG
- **WHEN** 用户点击"导出 PNG"按钮
- **THEN** 浏览器触发下载，文件名为"layout-<日期>.png"，图片包含当前画布的完整内容

#### Scenario: 画布为空时导出
- **WHEN** 画布上没有任何大板材时用户点击"导出 PNG"
- **THEN** 系统提示"画布为空，无法导出"

### Requirement: 导出包含利用率报告
系统 SHALL 在导出的 PNG 图片底部附加利用率摘要文字，格式为"大板材 N：宽×高mm，利用率 XX.X%"。

#### Scenario: 报告显示在导出图中
- **WHEN** 用户导出 PNG
- **THEN** 导出图片底部包含每张大板材的尺寸和利用率统计文字

### Requirement: 导入/导出 JSON 方案文件
系统 SHALL 支持将当前拼板方案（大板材配置、碎片列表、排布位置）导出为 JSON 文件，并支持从 JSON 文件导入恢复方案。

#### Scenario: 导出 JSON
- **WHEN** 用户点击"保存方案"按钮
- **THEN** 浏览器下载名为"layout-<日期>.json"的文件，包含完整的方案数据

#### Scenario: 导入 JSON
- **WHEN** 用户点击"加载方案"并选择合法的 JSON 文件
- **THEN** 系统恢复大板材配置、碎片列表和排布位置，画布更新显示

#### Scenario: 导入非法 JSON
- **WHEN** 用户选择的文件不是合法的拼板方案 JSON
- **THEN** 系统显示错误提示"文件格式不正确，无法加载"，当前方案不变
