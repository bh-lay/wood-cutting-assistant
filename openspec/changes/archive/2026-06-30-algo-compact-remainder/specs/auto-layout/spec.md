## ADDED Requirements

### Requirement: Dual-objective layout scoring
The auto-layout engine SHALL evaluate each candidate layout using a dual-objective score:
1. **Primary objective** — minimize the count of unplaced pieces (fewer unplaced = better)
2. **Secondary objective** — when primary objective is tied, maximize the area of the single largest remaining free rectangle across all boards

#### Scenario: All pieces placed — pick layout with largest contiguous remainder
- **WHEN** multiple strategies all result in 0 unplaced pieces
- **THEN** the algorithm SHALL select the strategy whose remaining free rectangles include the single largest rectangle by area

#### Scenario: Some pieces unplaced — minimize unplaced count first
- **WHEN** strategies produce different unplaced counts (e.g., 0 vs 2)
- **THEN** the algorithm SHALL select the strategy with fewer unplaced pieces, regardless of remainder contiguity

#### Scenario: Equal primary and secondary score — use last evaluated strategy
- **WHEN** two strategies tie on both unplaced count and largest free rectangle area
- **THEN** the algorithm MAY keep either result (implementation may keep the first or last tied result)

---

### Requirement: Exhaustive multi-strategy search (≥200 strategies)
The auto-layout engine SHALL try at least 200 distinct placement strategies per run, combining sort-order variation, guillotine split orientation variation, and random piece ordering.

#### Scenario: Deterministic output for same input
- **WHEN** the user runs auto-layout twice with the same boards and pieces
- **THEN** the algorithm SHALL produce identical placements both times (no non-determinism)

#### Scenario: Random strategies are reproducible via seeded PRNG
- **WHEN** the engine generates random-shuffle strategies
- **THEN** it SHALL use a seeded pseudo-random number generator (not `Math.random()`) so the shuffle sequence is fixed per strategy index

#### Scenario: Both guillotine split orientations are tried
- **WHEN** evaluating any sort-based strategy
- **THEN** the engine SHALL run that strategy with both "horizontal split first" and "vertical split first" orientations, treating each as a separate candidate

---

### Requirement: `guillotineLayout` exposes remaining free rectangles
The `guillotineLayout` internal function SHALL return both the list of placements and the list of remaining free rectangles after packing completes.

#### Scenario: Free rectangles returned after full packing pass
- **WHEN** `guillotineLayout` finishes placing all items it can fit
- **THEN** it SHALL return `{ placed: [...], freeRects: [...] }` where `freeRects` is the current guillotine free-rectangle list

#### Scenario: Largest free rect computed from returned data
- **WHEN** the scoring loop evaluates a strategy result
- **THEN** it SHALL compute `largestFreeRect = max(freeRects.map(r => r.w * r.h))` across all boards and use that value as the secondary score
