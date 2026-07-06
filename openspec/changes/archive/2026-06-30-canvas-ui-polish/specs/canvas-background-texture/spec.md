## ADDED Requirements

### Requirement: Noise/grain background texture
The canvas background SHALL render a subtle noise/grain texture using a pre-generated offscreen canvas pattern. Coverage ~3%, individual pixel alpha ~4%, random distribution with no visible directionality.

#### Scenario: Texture renders on load
- **WHEN** the canvas is first drawn
- **THEN** a faint grain texture is visible over the dark background

#### Scenario: Texture is seamless and non-repeating in appearance
- **WHEN** the canvas is any size
- **THEN** the texture tiles without visible seams or periodicity

#### Scenario: Texture does not interfere with board or piece visibility
- **WHEN** boards and pieces are rendered
- **THEN** the texture is drawn beneath all content layers and does not obscure labels or colors
