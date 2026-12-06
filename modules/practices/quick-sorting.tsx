"use client";

import type { SortItem, SortStep } from "./sorting/sort-types";
import SortVisualizer from "./sorting/sort-visualizer";

const DEFAULT_VALUES = [5, 1, 4, 2, 8, 3];

/** Inclusive list of the position indices between `lo` and `hi`. */
function range(lo: number, hi: number): number[] {
  return Array.from(
    { length: Math.max(hi - lo + 1, 0) },
    (_, index) => lo + index,
  );
}

/**
 * Runs quick sort (Lomuto partition, last value as pivot) once and records
 * every comparison, swap and locked pivot as a snapshot. Colours used by the
 * shared visualizer:
 * - violet (`special`): the pivot
 * - sky (`active`): the value being compared with the pivot
 * - amber (`swap`): the two positions being swapped
 * - green (`sorted`): pivots already locked into their final position
 */
function buildQuickSteps(startItems: SortItem[]): SortStep[] {
  const items = [...startItems];
  const total = items.length;
  const settled: number[] = [];

  const steps: SortStep[] = [];

  let comparisons = 0;
  let swaps = 0;

  const record = (step: Partial<SortStep>) => {
    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: [],
      sorted: [...settled],
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons,
      swaps,
      status: "",
      message: "",
      ...step,
    });
  };

  const settle = (index: number) => {
    if (!settled.includes(index)) settled.push(index);
  };

  record({
    status: "Ready",
    message:
      "Ready. Press Play, or step through the partitions one comparison at a time.",
  });

  if (total < 2) {
    settled.push(...range(0, total - 1));
    record({
      sortedPrefix: total,
      status: "Sorted",
      message: "The array is already sorted.",
    });
    return steps;
  }

  const quickSort = (lo: number, hi: number) => {
    if (lo > hi) return;

    if (lo === hi) {
      settle(lo);
      record({
        status: `Position ${lo} settled`,
        message: `${items[lo].value} is the only value left in this range, so position ${lo} is final.`,
      });
      return;
    }

    const pivot = items[hi];
    let storeIndex = lo;

    record({
      special: [hi],
      status: `Partition positions ${lo}–${hi}`,
      message: `Choose ${pivot.value} at position ${hi} as the pivot. Move every value ≤ ${pivot.value} to its left.`,
    });

    for (let scan = lo; scan < hi; scan++) {
      comparisons += 1;

      const candidate = items[scan];
      const goesLeft = candidate.value <= pivot.value;

      record({
        active: [scan, hi],
        special: [hi],
        status: `Compare ${candidate.value} with pivot ${pivot.value}`,
        message: goesLeft
          ? storeIndex === scan
            ? `Compare ${candidate.value} with pivot ${pivot.value} — it belongs on the left and is already at position ${storeIndex}.`
            : `Compare ${candidate.value} with pivot ${pivot.value} — it belongs on the left, so move it to position ${storeIndex}.`
          : `Compare ${candidate.value} with pivot ${pivot.value} — it belongs on the right, so leave it here.`,
      });

      if (!goesLeft) continue;

      if (storeIndex !== scan) {
        const displaced = items[storeIndex];

        [items[storeIndex], items[scan]] = [items[scan], items[storeIndex]];
        swaps += 1;

        record({
          swap: [storeIndex, scan],
          special: [hi],
          status: `Move ${candidate.value} left`,
          message: `Swap ${candidate.value} with ${displaced.value} so ${candidate.value} joins the smaller-values side at position ${storeIndex}.`,
        });
      }

      storeIndex += 1;
    }

    if (storeIndex !== hi) {
      const displaced = items[storeIndex];

      [items[storeIndex], items[hi]] = [items[hi], items[storeIndex]];
      swaps += 1;

      record({
        swap: [storeIndex, hi],
        status: `Place pivot ${pivot.value}`,
        message: `Swap the pivot ${pivot.value} with ${displaced.value} — ${pivot.value} now sits at its final position ${storeIndex}.`,
      });
    }

    settle(storeIndex);
    record({
      status: `Pivot ${pivot.value} locked at position ${storeIndex}`,
      message: `Everything left of position ${storeIndex} is ≤ ${pivot.value} and everything right is ≥ ${pivot.value}. Now sort each side.`,
    });

    quickSort(lo, storeIndex - 1);
    quickSort(storeIndex + 1, hi);
  };

  quickSort(0, total - 1);

  record({
    sorted: range(0, total - 1),
    sortedPrefix: total,
    status: "Sorted",
    message: `Sorted! ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}

export default function QuickSorting() {
  return (
    <SortVisualizer
      title="Quick Sort"
      description="Partition around a pivot, then sort the smaller and larger sides."
      problem="Given an array of numbers, sort it in ascending order using quick sort."
      example="nums = [ 5, 1, 4, 2, 8, 3 ] → [ 1, 2, 3, 4, 5, 8 ]"
      explanation="Quick sort picks a pivot — here the last value in the current range — and partitions the range around it. Scan the values: every value that is less than or equal to the pivot is moved to the front, and larger values are left behind. At the end of the scan the pivot is swapped between the two groups, so it is now at its final position. The same process then runs on the left and right sub-ranges until every value is locked in place. On average quick sort takes O(n log n) time with O(log n) stack space, but a bad pivot choice — such as already sorted input with a last-element pivot — can degrade it to O(n²)."
      timeComplexity="O(n log n) average"
      spaceComplexity="O(log n)"
      defaultValues={DEFAULT_VALUES}
      buildSteps={buildQuickSteps}
      specialLabel="pivot"
    />
  );
}
