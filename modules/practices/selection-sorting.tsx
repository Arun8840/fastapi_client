"use client";

import type { SortItem, SortStep } from "./sorting/sort-types";
import SortVisualizer from "./sorting/sort-visualizer";

const DEFAULT_VALUES = [5, 1, 4, 2, 8, 3];

/**
 * Runs selection sort once and records every scan, minimum change and swap.
 */
function buildSelectionSteps(startItems: SortItem[]): SortStep[] {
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
        "Ready. Press Play, or step through the scan one comparison at a time.",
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

  for (let i = 0; i < total - 1; i++) {
    let minIndex = i;

    steps.push({
      items: [...items],
      active: [],
      swap: [],
      special: [minIndex],
      sortedPrefix: i,
      sortedSuffix: 0,
      comparisons,
      swaps,
      status: `Pass ${i + 1} — find the minimum`,
      message: `Pass ${i + 1}: find the smallest value from position ${i} to ${total - 1}.`,
    });

    for (let j = i + 1; j < total; j++) {
      comparisons += 1;

      const candidate = items[j];
      const currentMin = items[minIndex];
      const isNewMin = candidate.value < currentMin.value;

      if (isNewMin) minIndex = j;

      steps.push({
        items: [...items],
        active: [j],
        swap: [],
        special: [minIndex],
        sortedPrefix: i,
        sortedSuffix: 0,
        comparisons,
        swaps,
        status: isNewMin
          ? `New minimum at position ${minIndex}`
          : `Comparing position ${j} with the minimum`,
        message: isNewMin
          ? `Compare ${candidate.value} with ${currentMin.value} — ${candidate.value} is smaller, so it becomes the new minimum.`
          : `Compare ${candidate.value} with ${currentMin.value} — ${currentMin.value} is still the smallest.`,
      });
    }

    if (minIndex !== i) {
      const targetValue = items[i].value;
      const minValue = items[minIndex].value;

      [items[i], items[minIndex]] = [items[minIndex], items[i]];
      swaps += 1;

      steps.push({
        items: [...items],
        active: [],
        swap: [i, minIndex],
        special: [],
        sortedPrefix: i,
        sortedSuffix: 0,
        comparisons,
        swaps,
        status: `Swapping positions ${i} and ${minIndex}`,
        message: `Swap ${targetValue} with the minimum ${minValue} at position ${minIndex}.`,
      });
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
      status: `Pass ${i + 1} complete`,
      message:
        minIndex === i
          ? `Pass ${i + 1} complete — ${items[i].value} was already the smallest, so no swap was needed.`
          : `Pass ${i + 1} complete — positions 0 to ${i} are sorted.`,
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

export default function SelectionSorting() {
  return (
    <SortVisualizer
      title="Selection Sort"
      description="Find the smallest value and move it to the front, one pass at a time."
      problem="Given an array of numbers, sort it in ascending order using selection sort."
      example="nums = [ 5, 1, 4, 2, 8, 3 ] → [ 1, 2, 3, 4, 5, 8 ]"
      explanation="Selection sort grows a sorted prefix from the left. On each pass, scan the unsorted part to find the smallest value. Once the scan is finished, swap that minimum into the first unsorted position. Repeat until only one value is left — the array is then sorted."
      defaultValues={DEFAULT_VALUES}
      buildSteps={buildSelectionSteps}
      specialLabel="minimum"
    />
  );
}
