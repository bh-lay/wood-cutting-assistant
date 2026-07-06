## MODIFIED Requirements

### Requirement: Canvas input event handling
画布 SHALL 使用 Pointer Events API（`pointerdown/pointermove/pointerup/pointercancel`）处理所有交互，同时支持鼠标、触控笔和触控输入。单指/单 pointer 行为与原鼠标行为等价；双 pointer 激活 pinch-to-zoom 和双指平移模式。

#### Scenario: Mouse drag still works
- **WHEN** 用户使用鼠标拖拽碎片
- **THEN** 碎片跟随鼠标移动，松手后放置，行为与改动前一致

#### Scenario: Touch drag moves piece
- **WHEN** 用户用单指触控拖拽已排入碎片
- **THEN** 碎片跟随手指移动，松手后放置并触发吸附

#### Scenario: Two-pointer activates pinch mode
- **WHEN** 第二个 pointer 落下时第一个 pointer 已经活跃
- **THEN** 进入 pinch/pan 模式，不触发碎片拖拽
