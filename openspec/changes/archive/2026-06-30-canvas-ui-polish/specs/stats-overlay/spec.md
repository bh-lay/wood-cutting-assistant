## ADDED Requirements

### Requirement: Stats panel fixed to canvas bottom-right
The utilization stats panel SHALL be displayed as a fixed-position overlay in the bottom-right corner of the viewport, outside the sidebar and separate from the scroll flow.

#### Scenario: Stats visible when placements exist
- **WHEN** one or more pieces are placed on a board
- **THEN** the stats overlay appears in the bottom-right of the viewport showing board utilization percentages

#### Scenario: Stats hidden when no placements exist
- **WHEN** no pieces are placed
- **THEN** the stats overlay is not shown

#### Scenario: Stats do not overlap scrollable canvas content
- **WHEN** the user scrolls or pans the canvas
- **THEN** the stats panel stays fixed at bottom-right and does not move with canvas content

#### Scenario: Stats panel has semi-transparent background
- **WHEN** the stats panel is displayed
- **THEN** it has a frosted/semi-transparent dark background matching the navbar/sidebar style
