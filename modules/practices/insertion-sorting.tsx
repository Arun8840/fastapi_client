"use client";

import type { SortItem, SortStep } from "./sorting/sort-types";
import SortVisualizer from "./sorting/sort-visualizer";

const DEFAULT_VALUES = [5, 1, 4, 2, 8, 3];

/**
 * Runs insertion sort once and records the key moving left through the sorted
 * prefix. Adjacent swaps keep every step easy to animate with Motion.
 */
function buildInsertionSteps(startItems: SortItem[]): SortStep[] {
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
        "Ready. Press Play, or step through the insertion one comparison at a time.",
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
  let swaps = 0;

  for (let i = 1; i < total; i++) {
    let j = i;
    const keyValue = items[i].value;

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: [i],
      sortedPrefix: i,
      sortedSuffix: 0,
      comparisons,
      swaps,
      status: `Inserting ${keyValue}`,
      message: `Pass ${i}: insert ${keyValue} into the sorted prefix.`,
    });

    while (j > 0) {
      comparisons += 1;

      const left = items[j - 1];
      const key = items[j];
      const willSwap = left.value > key.value;

      if (!willSwap) {
        steps.push({
          items: [...items],
          active: [j - 1],
          swap: [],
          special: [j],
          sortedPrefix: i,
          sortedSuffix: 0,
          comparisons,
          swaps,
          status: `Compare ${left.value} and ${key.value}`,
          message: `Compare ${left.value} and ${key.value} — ${key.value} is in the right place.`,
        });
        break;
      }

      [items[j - 1], items[j]] = [items[j], items[j - 1]];
      swaps += 1;

      steps.push({
        items: [...items],
        active: [],
        swap: [j - 1, j],
        special: [],
        sortedPrefix: i,
        sortedSuffix: 0,
        comparisons,
        swaps,
        status: `Moving ${keyValue} left`,
        message: `Compare ${left.value} and ${key.value} — ${left.value} > ${key.value}, so move ${keyValue} left.`,
      });

      j -= 1;
    }

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: [],
      sortedPrefix: i + 1,
      sortedSuffix: 0,
      comparisons,
      swaps,
      status: `Pass ${i} complete`,
      message: `Pass ${i} complete — positions 0 to ${i} are sorted.`,
    });
  }

  steps.push({
    items: [...items],
    active: [],
    swap: [],
    special: [],
    sortedPrefix: total,
    sortedSuffix: 0,
    comparisons,
    swaps,
    status: "Sorted",
    message: `Sorted! ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return steps;
}

export default function InsertionSorting() {
  return (
    <SortVisualizer
      title="Insertion Sort"
      description="Grow a sorted prefix by moving each new key into place."
      problem="Given an array of numbers, sort it in ascending order using insertion sort."
      example="nums = [ 5, 1, 4, 2, 8, 3 ] → [ 1, 2, 3, 4, 5, 8 ]"
      explanation="Insertion sort builds a sorted prefix one value at a time. Take the next unsorted value as the key, compare it with the value on its left, and keep moving the key left while the left value is bigger. When the left value is smaller, the key is in place and the sorted prefix grows by one. Repeat until every value has been inserted."
      defaultValues={DEFAULT_VALUES}
      buildSteps={buildInsertionSteps}
      specialLabel="key"
    />
  );
}
