## Context

`useAutoLayout.js` implements Guillotine BSSF (Best Short Side Fit) bin-packing. It tries 12 sort-order strategies and picks the best result by `(unplacedCount ASC, placedArea DESC)`. The `guillotineSplit` function always chooses the split orientation that minimizes the shorter leftover side — this is the BSSF heuristic and is correct for minimizing waste, but it does not consider whether the remaining space stays contiguous.

**The flaw**: When all 18 pieces fit on a single 2440×1220 board with every strategy, `unplacedCount = 0` and `placedArea` is the same across all strategies (all pieces are placed). The tiebreaker never fires, so the algorithm returns the first strategy's result — which is fragmented.

## Goals / Non-Goals

**Goals:**
- Primary: maximize number of pieces placed (minimize `unplacedCount`)
- Secondary: given the same placement count, maximize the area of the single largest remaining free rectangle
- Try ≥200 strategies so the secondary criterion has a real chance to discriminate

**Non-Goals:**
- Optimal packing (NP-hard) — we're still using a greedy heuristic
- UI changes
- Changing how placements are stored or rendered

## Decisions

### 1. Secondary scoring: `largestFreeRect` over `placedArea`

After placing all pieces with guillotine, the `freeRects` array contains remaining rectangles. The largest one by area is the score. This directly measures "how usable is the leftover space."

**Alternative considered**: minimize number of free rectangles. Rejected — a board with ten 210×100 fragments scores the same as one with a single 2100×100 strip, but the strip is far more useful.

**Alternative considered**: measure fragmentation entropy. Rejected — too complex, opaque to debug.

### 2. Return `freeRects` from `guillotineLayout`

Currently `guillotineLayout` returns only `placed[]`. It now also returns `freeRects` at the end of packing, which the scoring loop uses to compute `largestFreeRect`.

### 3. Expand strategies: sort variants × split variants × random shuffles

Three sources of strategies:
- **Sort-based** (existing 12, kept): deterministic, covers common orderings
- **Split orientation variants**: for each sort strategy, run both "shorter side split first" (BSSF default) and "longer side split first" — doubles strategy count at near-zero cost, often produces more contiguous remainders
- **Random shuffles** (new): 80 shuffles using a seeded LCG PRNG (no `Math.random()` — must be deterministic for reproducibility). Seed sequence: `1, 2, 3, ... 80`.

Total: 12 × 2 + 80 × 2 = 184 strategies (~200 as specified).

**Why random shuffles?** Piece insertion order has a non-obvious effect on guillotine packing. No single sort order dominates across all inputs. Random sampling of the ordering space finds arrangements that sort heuristics miss.

**Why seeded PRNG?** Reproducibility — the same pieces always produce the same layout. Users can re-run auto-layout and get consistent results.

### 4. LCG PRNG for shuffle (no `Math.random()`)

Simple 32-bit LCG: `seed = (seed * 1664525 + 1013904223) & 0xFFFFFFFF`. Used for Fisher-Yates shuffle. No external dependency.

### 5. `guillotineSplit` becomes `guillotineSplitBoth`

The split orientation flag is passed as a parameter `preferHorizontal: boolean`. When `true`, the longer leftover is split horizontally first — this tends to preserve tall vertical free rectangles, which suits tall pieces placed next. The caller (loop) alternates between both orientations.

## Risks / Trade-offs

- **Performance**: 184 strategies × up to 50 pieces × N boards. Each `guillotineLayout` call is O(pieces × freeRects) ≈ O(n²) in the worst case. At n=50, 184 calls ≈ 9,200 inner iterations — still well under 1ms on any modern CPU. Safe.
- **Quality not guaranteed optimal**: greedy heuristic + exhaustive ordering search still won't find the provably optimal packing. Accepted — this is a practical improvement, not an academic solver.
- **Determinism**: seeded PRNG ensures same output for same input. If users add/remove pieces, layout changes — expected behavior.

## Migration Plan

Drop-in replacement for `useAutoLayout.js`. No API changes, no store changes, no UI changes. Old behavior is superseded entirely — no feature flag needed.

## Open Questions

_(none — scope is fully defined)_
