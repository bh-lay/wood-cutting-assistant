# pinia-layout-store Spec

## Purpose

Pinia store (`useLayoutStore`) managing all layout state — boards, pieces, placements, kerf, and derived geometry — replacing the legacy `state.js` module.

## Requirements

### Requirement: useLayoutStore 状态字段
`useLayoutStore` SHALL 暴露与原 `state.js` 完全对应的响应式字段：`boards`、`pieces`、`placements`、`kerfMm`（默认 3）、`showCutPath`、`unplacedPieceIds`，以及所有原有方法（addBoard/removeBoard/addPiece/removePiece/addPlacement/removePlacement/clearPlacements/getPlacementRect/placementFitsOnBoard/placementOverlapsOthers/getBoardWorldX/getTotalWorldWidth/getTotalWorldHeight/getStats/serialize/deserialize）。

#### Scenario: 添加板材
- **WHEN** 调用 `store.addBoard(2440, 1220)`
- **THEN** `store.boards` 中新增一条记录，字段包含 `id`、`width`、`height`

#### Scenario: 序列化与反序列化
- **WHEN** 调用 `store.serialize()` 后再 `store.deserialize(json)`
- **THEN** 所有字段（含 `kerfMm`）完整恢复，`unplacedPieceIds` 清空

### Requirement: kerfMm 响应式同步
`kerfMm` SHALL 为响应式 `ref`，修改后 autoLayout composable 在下次调用时读取最新值。

#### Scenario: 修改 kerf 后重新排布
- **WHEN** 将 `store.kerfMm` 从 3 改为 5，再执行自动排布
- **THEN** 排布结果中相邻碎片间距反映新的 kerf 值

### Requirement: BOARD_GAP_MM 常量
Store SHALL 导出 `BOARD_GAP_MM = 50`，供 CanvasView 计算多板材世界坐标偏移。

#### Scenario: 多板材世界 X 偏移
- **WHEN** 存在两块板材宽度均为 2440mm
- **THEN** `store.getBoardWorldX(board2.id)` 返回 `2440 + 50 = 2490`
