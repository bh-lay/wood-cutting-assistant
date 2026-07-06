## ADDED Requirements

### Requirement: URL 参数触发样例加载
当页面 URL 包含 `?sample=<name>` 参数时，应用自动从 `public/samples/<name>.json` 加载方案数据。

#### Scenario: 有效样例名且文件存在
- **WHEN** URL 含 `?sample=furniture` 且 `public/samples/furniture.json` 存在
- **THEN** 应用加载该文件并反序列化，画布显示样例排布，不显示默认空板材

#### Scenario: 文件不存在或网络失败
- **WHEN** URL 含 `?sample=missing` 但对应文件不存在
- **THEN** 静默降级，应用显示默认空白画布，无错误提示

#### Scenario: 样例名包含非法字符
- **WHEN** URL 含 `?sample=../../etc/passwd`
- **THEN** 忽略该参数，显示默认空白画布

#### Scenario: 无 sample 参数
- **WHEN** URL 不含 `?sample` 参数
- **THEN** 应用行为与现在相同，显示默认空白画布
