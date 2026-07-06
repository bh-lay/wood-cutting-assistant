# Tasks: algo-compact-remainder

## Implementation

- [x] **Task 1**: Add `splitHorizontalFirst` parameter to `guillotineSplit`

  In `src/composables/useAutoLayout.js`, update `guillotineSplit(fr, pw, ph)` to accept a third boolean parameter `hFirst`. When `hFirst` is `true`, prefer the horizontal split (bottom strip spans full width); when `false` keep the existing BSSF behavior (choose based on which leftover is smaller).

  ```js
  function guillotineSplit(fr, pw, ph, hFirst = false) {
    const leftoverW = fr.w - pw
    const leftoverH = fr.h - ph
    const useHoriz = hFirst ? true : leftoverW < leftoverH
    // ... same rect construction, but branching on useHoriz instead of leftoverW < leftoverH
  }
  ```

- [x] **Task 2**: Update `guillotineLayout` to accept a `splitHFirst` flag and return `freeRects`

  Change the function signature to `guillotineLayout(board, items, kerf, splitHFirst = false)`. Pass `splitHFirst` through to `guillotineSplit`. Change the return value from `placed` array to `{ placed, freeRects }`.

- [x] **Task 3**: Add seeded LCG PRNG and `seededShuffle` utility

  Add two pure functions above `buildItems`:
  ```js
  function lcg(seed) {
    return ((seed * 1664525 + 1013904223) & 0x7fffffff) >>> 0
  }
  function seededShuffle(arr, seed) {
    const a = [...arr]
    let s = seed >>> 0
    for (let i = a.length - 1; i > 0; i--) {
      s = lcg(s)
      const j = s % (i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  ```

- [x] **Task 4**: Expand `strategies` array to include split-orientation variants and random shuffles

  Replace the current `strategies` array (12 entries, plain sort functions) with a flat array of `{ sortFn, splitHFirst }` objects:

  - Keep all 12 existing sort functions, each producing two entries: `splitHFirst: false` and `splitHFirst: true` → 24 entries
  - Add 80 random-shuffle entries (seeds 1–80) × 2 split orientations → 160 entries
  - Total: 184 entries

  Each entry shape: `{ label: string, prepare: (base) => items[], splitHFirst: boolean }`
  - Sort-based entries: `prepare = (base) => sortFn(base)`
  - Shuffle entries: `prepare = (base) => seededShuffle(base, seed)`

- [x] **Task 5**: Update the scoring loop to use `largestFreeRect` as secondary criterion

  In the `runAutoLayout` loop, replace:
  ```js
  const placedArea = placed.reduce((s, p) => s + p.area, 0)
  if (best === null || unplacedCount < best.unplacedCount ||
      (unplacedCount === best.unplacedCount && placedArea > best.placedArea)) {
    best = { placed, remaining, unplacedCount, placedArea }
  }
  ```
  With:
  ```js
  let largestFree = 0
  for (const fr of stratFreeRects) {
    const a = fr.w * fr.h
    if (a > largestFree) largestFree = a
  }
  if (best === null || unplacedCount < best.unplacedCount ||
      (unplacedCount === best.unplacedCount && largestFree > best.largestFree)) {
    best = { placed, remaining, unplacedCount, largestFree }
  }
  ```

  Where `stratFreeRects` is collected by aggregating the `freeRects` returned from each board's `guillotineLayout` call within the strategy loop.

- [x] **Task 6**: Update the strategy execution block to pass `splitHFirst` and collect `freeRects`

  In the per-strategy loop body, pass `strat.splitHFirst` to `guillotineLayout` and accumulate the returned `freeRects`:
  ```js
  for (const strat of strategies) {
    const items = strat.prepare(base)
    const placed = []
    const stratFreeRects = []
    let remaining = items.map(it => ({ ...it, unplaced: false }))

    for (const board of store.boards) {
      if (remaining.length === 0) break
      remaining.forEach(it => { it.unplaced = false })
      const { placed: boardPlaced, freeRects } = guillotineLayout(board, remaining, kerf, strat.splitHFirst)
      stratFreeRects.push(...freeRects)
      // ... rest of placement logic unchanged
    }
    // ... scoring using stratFreeRects
  }
  ```

- [x] **Task 7**: Remove the now-unused `placedArea` field from the score object and `placed` entries

  The `area` property added per placement in `placed.push(...)` and the `placedArea` accumulator are no longer used. Remove them to keep the code clean.
