export const SORT_LIMITS = {
  minItems: 2,
  maxItems: 10,
  minValue: 1,
  maxValue: 99,
} as const;

export type SortItem = {
  id: string;
  value: number;
};

export type SortStep = {
  items: SortItem[];
  /** Bars involved in the current comparison/scan (sky highlight). */
  active: number[];
  /** Bars being swapped (amber highlight). */
  swap: number[];
  /** Optional extra highlight, e.g. the minimum or insertion key (violet). */
  special: number[];
  /** Indices already in their final position (green), e.g. quick sort pivots. */
  sorted?: number[];
  /** Number of final elements at the start of the array. */
  sortedPrefix: number;
  /** Number of final elements at the end of the array. */
  sortedSuffix: number;
  comparisons: number;
  swaps: number;
  status: string;
  message: string;
};

export function parseSortValues(raw: string): {
  values: number[];
  error: string | null;
} {
  const { minItems, maxItems, minValue, maxValue } = SORT_LIMITS;

  const values = raw
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => Number(token));

  if (values.length === 0) {
    return { values: [], error: `Enter at least ${minItems} numbers.` };
  }
  if (values.some((value) => !Number.isInteger(value))) {
    return { values: [], error: "Use whole numbers only." };
  }
  if (values.some((value) => value < minValue || value > maxValue)) {
    return {
      values: [],
      error: `Use numbers between ${minValue} and ${maxValue}.`,
    };
  }
  if (values.length < minItems || values.length > maxItems) {
    return {
      values: [],
      error: `Use between ${minItems} and ${maxItems} numbers.`,
    };
  }

  return { values, error: null };
}
