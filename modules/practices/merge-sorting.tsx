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
 * Runs merge sort once and records every split, comparison and write as a
 * snapshot. Colours used by the shared visualizer:
 * - violet (`special`): the run currently being split or merged
 * - sky (`active`): the two values being compared
 * - amber (`swap`): the merged run being written back
 */
function buildMergeSteps(startItems: SortItem[]): SortStep[] {
  const items = [...startItems];
  const total = items.length;

  const steps: SortStep[] = [
    {
      items: [...items],
      active: [],
      swap: [],
      special: [],
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons: 0,
      swaps: 0,
      status: "Ready",
      message:
        "Ready. Press Play, or step through the splits and merges one step at a time.",
    },
  ];

  if (total < 2) {
    steps.push({
      ...steps[0],
      sortedPrefix: total,
      status: "Sorted",
      message: "The array is already sorted.",
    });
    return steps;
  }

  let comparisons = 0;
  let writes = 0;

  const mergeSort = (lo: number, hi: number) => {
    if (lo >= hi) return;

    const mid = Math.floor((lo + hi) / 2);
    const run = range(lo, hi);

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: run,
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons,
      swaps: writes,
      status: `Divide positions ${lo}–${hi}`,
      message: `Split positions ${lo}–${hi} into ${lo}–${mid} and ${mid + 1}–${hi}.`,
    });

    mergeSort(lo, mid);
    mergeSort(mid + 1, hi);

    const left = items.slice(lo, mid + 1);
    const right = items.slice(mid + 1, hi + 1);
    const merged: SortItem[] = [];

    let i = 0;
    let j = 0;

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: run,
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons,
      swaps: writes,
      status: `Merge positions ${lo}–${mid} and ${mid + 1}–${hi}`,
      message: `Merge the sorted runs at positions ${lo}–${mid} and ${mid + 1}–${hi}.`,
    });

    while (i < left.length && j < right.length) {
      comparisons += 1;

      const leftItem = left[i];
      const rightItem = right[j];
      const takeLeft = leftItem.value <= rightItem.value;

      steps.push({
        items: [...items],
        active: [lo + i, mid + 1 + j],
        swap: [],
        special: [],
        sortedPrefix: 0,
        sortedSuffix: 0,
        comparisons,
        swaps: writes,
        status: `Compare ${leftItem.value} and ${rightItem.value}`,
        message: `Compare ${leftItem.value} and ${rightItem.value} — take ${takeLeft ? leftItem.value : rightItem.value} from the ${takeLeft ? "left" : "right"} run.`,
      });

      if (takeLeft) {
        merged.push(leftItem);
        i += 1;
      } else {
        merged.push(rightItem);
        j += 1;
      }
    }

    while (i < left.length) {
      merged.push(left[i]);
      i += 1;
    }
    while (j < right.length) {
      merged.push(right[j]);
      j += 1;
    }

    // Write the whole run at once. Writing position by position would leave
    // the picked value at its old slot too, briefly duplicating an item (and
    // its React key) in the snapshot.
    merged.forEach((item, offset) => {
      items[lo + offset] = item;
    });
    writes += merged.length;

    steps.push({
      items: [...items],
      active: [],
      swap: run,
      special: [],
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons,
      swaps: writes,
      status: `Write merged run at positions ${lo}–${hi}`,
      message: `Write the merged run back in order: ${merged
        .map((entry) => entry.value)
        .join(", ")}.`,
    });

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: run,
      sortedPrefix: 0,
      sortedSuffix: 0,
      comparisons,
      swaps: writes,
      status: `Run ${lo}–${hi} sorted`,
      message: `Positions ${lo}–${hi} now form one sorted run: ${items
        .slice(lo, hi + 1)
        .map((entry) => entry.value)
        .join(", ")}.`,
    });
  };

  mergeSort(0, total - 1);

  steps.push({
    items: [...items],
    active: [],
    swap: [],
    special: [],
    sortedPrefix: total,
    sortedSuffix: 0,
    comparisons,
    swaps: writes,
    status: "Sorted",
    message: `Sorted! ${comparisons} comparisons and ${writes} writes.`,
  });

  return steps;
}




export default function MergeSorting() {
  return (
    <SortVisualizer
      title="Merge Sort"
      description="Split the array into halves, sort each half, then merge the sorted runs."
      problem="Given an array of numbers, sort it in ascending order using merge sort."
      example="nums = [ 5, 1, 4, 2, 8, 3 ] → [ 1, 2, 3, 4, 5, 8 ]"
      explanation="Merge sort keeps splitting the array in half until every piece holds a single value. It then merges pairs of sorted runs back together: compare the front value of the left run with the front value of the right run, and write the smaller one into the merged result. Because the array is halved on every level, there are about log n levels of work and each level touches every value once — giving O(n log n) time, at the cost of O(n) extra space for the merged runs."
      timeComplexity="O(n log n)"
      spaceComplexity="O(n)"
      defaultValues={DEFAULT_VALUES}
      buildSteps={buildMergeSteps}
      specialLabel="merged run"
      swapLabel="write"
    />
  );
}
