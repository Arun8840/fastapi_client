"use client";

import type { SortItem, SortStep } from "./sorting/sort-types";
import SortVisualizer from "./sorting/sort-visualizer";

const DEFAULT_VALUES = [5, 1, 4, 2, 8, 3];

/**
 * Runs bubble sort once and records every comparison/swap as a snapshot.
 * The shared visualizer uses the snapshots for play, pause, rewind and scrub.
 */
function buildBubbleSteps(startItems: SortItem[]): SortStep[] {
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
        "Ready. Press Play, or step through the comparisons one at a time.",
    },
  ];

  if (total < 2) {
    steps.push({
      ...steps[0],
      sortedSuffix: total,
      status: "Sorted",
      message: "The array is already sorted.",
    });
    return steps;
  }

  let comparisons = 0;
  let swaps = 0;

  for (let pass = 0; pass < total - 1; pass++) {
    let swappedThisPass = false;

    for (let j = 0; j < total - 1 - pass; j++) {
      comparisons += 1;

      const left = items[j];
      const right = items[j + 1];
      const willSwap = left.value > right.value;

      if (willSwap) {
        items[j] = right;
        items[j + 1] = left;
        swaps += 1;
        swappedThisPass = true;
      }

      steps.push({
        items: [...items],
        active: willSwap ? [] : [j, j + 1],
        swap: willSwap ? [j, j + 1] : [],
        special: [],
        sortedPrefix: 0,
        sortedSuffix: pass,
        comparisons,
        swaps,
        status: willSwap
          ? `Swapping positions ${j} and ${j + 1}`
          : `Comparing positions ${j} and ${j + 1}`,
        message: willSwap
          ? `Compare ${left.value} and ${right.value} — ${left.value} > ${right.value}, so swap them.`
          : `Compare ${left.value} and ${right.value} — they are in order, so leave them.`,
      });
    }

    if (!swappedThisPass) {
      steps.push({
        items: [...items],
        active: [],
        swap: [],
        special: [],
        sortedPrefix: 0,
        sortedSuffix: total,
        comparisons,
        swaps,
        status: "Sorted",
        message: `No swaps in pass ${pass + 1}, so the array is already sorted.`,
      });
      return steps;
    }

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: [],
      sortedPrefix: 0,
      sortedSuffix: pass + 1,
      comparisons,
      swaps,
      status: `Pass ${pass + 1} complete`,
      message: `Pass ${pass + 1} complete — the largest remaining value is now in its final position.`,
    });
  }

  steps.push({
    items: [...items],
    active: [],
    swap: [],
    special: [],
    sortedPrefix: 0,
    sortedSuffix: total,
    comparisons,
    swaps,
    status: "Sorted",
    message: `Sorted! ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}

export default function BubbleSorting() {
  return (
    <SortVisualizer
      title="Bubble Sort"
      description="Watch each comparison and swap move the bars into order."
      problem="Given an array of numbers, sort it in ascending order using bubble sort."
      example="nums = [ 5, 1, 4, 2, 8, 3 ] → [ 1, 2, 3, 4, 5, 8 ]"
      explanation="Compare each pair of neighbours from left to right. If the left value is bigger, swap them so the bigger value keeps bubbling to the right. After one full pass, the largest value is in its final position. Repeat until no swaps are needed — the array is then sorted."
      defaultValues={DEFAULT_VALUES}
      buildSteps={buildBubbleSteps}
    />
  );
}
