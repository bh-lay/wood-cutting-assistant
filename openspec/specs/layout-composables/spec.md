# layout-composables Spec

## Purpose

Vue 3 composables (`useAutoLayout`, `useCutPath`) encapsulating the guillotine auto-layout algorithm and cut-path generation logic, migrated from legacy `autoLayout.js` and `cutPath.js`.

## Requirements

### Requirement: useAutoLayout composable
`useAutoLayout` SHALL 导出 `runAutoLayout()` 函数，接收 store 引用（或直接 import store），执行 12 种策略的 guillotine BSSF 排布，将最优结果写入 store，返回未排入数量。算法逻辑与原 `autoLayout.js` 完全一致。

#### Scenario: 多策略选最优
- **WHEN** 调用 `runAutoLayout()` 且存在板材和碎片
- **THEN** 12 种排布策略均被尝试，选出未排入数最少、面积利用率最高的方案写入 store

#### Scenario: 无板材时不崩溃
- **WHEN** `store.boards` 为空时调用 `runAutoLayout()`
- **THEN** 函数立即返回 0，store 不变

### Requirement: useCutPath composable
`useCutPath` SHALL 导出 `generateCutLines(board)` 函数，根据 store 中指定板材的 placements 计算锯切线集合（含 isThrough 标记和排序），逻辑与原 `cutPath.js` 一致。

#### Scenario: 通切线优先
- **WHEN** 板材上存在贯穿整个板材宽度/高度的切割线
- **THEN** `isThrough: true` 的切割线排在结果数组最前面

#### Scenario: 空板材返回空数组
- **WHEN** 板材上没有任何 placement
- **THEN** `generateCutLines(board)` 返回 `[]`
