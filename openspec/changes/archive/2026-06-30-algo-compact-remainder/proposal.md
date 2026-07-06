## Why

The current bin-packing algorithm optimizes placement order but uses **total placed area** as its secondary tiebreaker. When all pieces fit on a single board, every strategy produces the same placed area (100%), so the tiebreaker is meaningless — the algorithm arbitrarily picks whichever strategy ran last as "best." The result is a fragmented board with many small unusable gaps scattered between pieces. A woodworker needs leftover space to be a single large rectangle they can actually reuse.

## What Changes

- **Expand strategy count from 12 to ~200+**: add random shuffle permutations (seeded for reproducibility) alongside all existing sort-based strategies, dramatically increasing the chance of finding a placement order that leaves a large contiguous remainder
- **Replace secondary scoring criterion**: swap `placedArea` for `largestFreeRect` — after placing all pieces, score the layout by the area of the single largest remaining free rectangle. This directly rewards compact, grouped arrangements over scattered ones.
- **Try both guillotine split orientations**: currently the split is deterministic (shorter leftover first). Add a second pass that prefers the longer-side split, doubling strategy variants at zero cost.
- **Expose attempt count as a configurable constant**: `MAX_STRATEGIES = 200` so it can be tuned easily.

## Capabilities

### New Capabilities

- `auto-layout`: Bin-packing algorithm that places pieces onto boards, now with dual-objective scoring (maximize placed pieces first, maximize contiguous remainder second) and exhaustive multi-strategy search.

### Modified Capabilities

_(none — no existing spec files in openspec/specs/)_

## Impact

- `src/composables/useAutoLayout.js`: primary change — strategy generation, scoring function, split orientation variants
- No UI changes required
- No store changes required
- Performance: 200 strategies × N boards is still sub-second for typical piece counts (≤50 pieces)
