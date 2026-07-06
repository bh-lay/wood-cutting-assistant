## ADDED Requirements

### Requirement: Canvas occupies full viewport
The canvas element SHALL fill the entire viewport (100vw × 100vh), with UI elements overlaid as fixed-position layers on top.

#### Scenario: Canvas fills viewport on load
- **WHEN** the app renders
- **THEN** the canvas element occupies 100% of the viewport width and height

#### Scenario: fitView respects UI padding
- **WHEN** fitView() is called
- **THEN** the layout fits within the logical content area: top 120px, right 60px, bottom 60px, left 300px

#### Scenario: Content never hidden under navbar
- **WHEN** pieces are placed near the top of a board
- **THEN** they remain visible below the navbar overlay (120px from top)

#### Scenario: Content never hidden under sidebar
- **WHEN** pieces are placed near the left of a board
- **THEN** they remain visible to the right of the sidebar overlay (300px from left)
