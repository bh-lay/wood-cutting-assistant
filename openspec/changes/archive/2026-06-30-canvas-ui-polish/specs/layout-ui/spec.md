## ADDED Requirements

### Requirement: Navbar is fixed with semi-transparent background
The top navigation bar SHALL use `position: fixed` and a semi-transparent frosted-glass background (backdrop-filter blur + translucent fill) so the canvas is visible through it.

#### Scenario: Navbar stays at top on pan/zoom
- **WHEN** the user pans or zooms the canvas
- **THEN** the navbar remains fixed at the top of the viewport

#### Scenario: Navbar has translucent background
- **WHEN** canvas content scrolls behind the navbar
- **THEN** canvas is partially visible through the navbar background

### Requirement: Sidebar is fixed with semi-transparent background
The left sidebar SHALL use `position: fixed` and match the navbar's translucent frosted-glass treatment.

#### Scenario: Sidebar stays in place on pan/zoom
- **WHEN** the user pans or zooms the canvas
- **THEN** the sidebar remains fixed at the left of the viewport

#### Scenario: Sidebar has translucent background
- **WHEN** canvas content is behind the sidebar
- **THEN** canvas is partially visible through the sidebar background
