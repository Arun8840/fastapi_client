"use client";

import type { Difficulty } from "../types";

export type DifficultyFilterValue = Difficulty | "all";

const OPTIONS: { value: DifficultyFilterValue; label: string }[] = [
  { value: "all", label: "All levels" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid" },
  { value: "senior", label: "Senior" },
];

interface DifficultyFilterProps {
  value: DifficultyFilterValue;
  onChange: (value: DifficultyFilterValue) => void;
}

export default function DifficultyFilter({
  value,
  onChange,
}: DifficultyFilterProps) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Difficulty
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {OPTIONS.map((option) => {
          const active = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-muted"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
