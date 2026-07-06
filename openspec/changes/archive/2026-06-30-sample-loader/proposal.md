## Why

新用户打开应用时面对空白画布，缺乏直观展示。通过 URL 参数自动加载预置样例，可以让用户立即看到完整的排布效果，降低上手门槛。

## What Changes

- 新增 `?sample=xxx` URL 参数支持，应用启动时检测该参数
- 从 `public/samples/` 目录动态 fetch 对应的 `xxx.json` 文件
- 加载成功则反序列化到 store，替换空白初始状态
- 加载失败（文件不存在、格式错误）则静默降级，保持空白画布
- 内置一个样例文件 `public/samples/furniture.json`（家具板材排布示例）

## Capabilities

### New Capabilities

- `sample-loader`: URL 参数驱动的样例文件加载，支持从 public/samples/ 目录读取 JSON 方案

### Modified Capabilities

（无已有 spec 需要修改）

## Impact

- `src/App.vue`：`onMounted` 中增加 URL 参数检测与 fetch 逻辑
- `public/samples/furniture.json`：新增样例数据文件
- 无新依赖，无 breaking changes
