## ADDED Requirements

### Requirement: Pinch-to-zoom on canvas
画布 SHALL 支持双指捏合手势进行缩放，缩放中心为两指中点。

#### Scenario: Pinch in to zoom in
- **WHEN** 用户在画布上用两指向外展开
- **THEN** 画布以两指中点为中心放大，scale 增加

#### Scenario: Pinch out to zoom out
- **WHEN** 用户在画布上用两指向内捏合
- **THEN** 画布以两指中点为中心缩小，scale 减小，最小值 0.05

#### Scenario: Pinch respects scale bounds
- **WHEN** pinch 缩放计算结果超出 [0.05, 2] 范围
- **THEN** scale 被 clamp 到边界值，不继续缩放

### Requirement: Two-finger pan on canvas
画布 SHALL 支持双指平移，平移量与两指移动距离一致。

#### Scenario: Two-finger pan moves canvas
- **WHEN** 用户用两根手指在画布上同向移动
- **THEN** 画布 offsetX/offsetY 随手指位移更新，内容跟随移动

### Requirement: Single-finger drag piece from tray
在触控设备上，用户 SHALL 能用单指从未排入碎片区拖拽碎片到大板材。

#### Scenario: Drag tray piece to board
- **WHEN** 用户长按或直接拖动未排入碎片区中的某个碎片
- **THEN** 碎片显示拖拽 ghost，松手后放置到大板材上（触发吸附逻辑）

#### Scenario: Drag outside board cancels
- **WHEN** 用户拖拽碎片后松手位置不在任何大板材上
- **THEN** 碎片返回未排入碎片区，不产生新 placement

### Requirement: Touch prevents browser default gestures
画布元素 SHALL 阻止浏览器默认的触控行为（页面滚动、系统缩放）。

#### Scenario: No page scroll during canvas interaction
- **WHEN** 用户在画布区域进行触控操作
- **THEN** 页面不发生滚动，浏览器不弹出缩放 UI
