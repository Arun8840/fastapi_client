"use client";

import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  parseSortValues,
  SORT_LIMITS,
  type SortItem,
  type SortStep,
} from "./sort-types";

const BASE_STEP_MS = 600;

type SortVisualizerProps = {
  title: string;
  description: string;
  problem: string;
  example: string;
  explanation: ReactNode;
  timeComplexity?: string;
  spaceComplexity?: string;
  defaultValues: number[];
  buildSteps: (items: SortItem[]) => SortStep[];
  /** Violet legend label, e.g. "minimum" or "key". */
  specialLabel?: string;
  /** Amber legend and counter label, e.g. "swap" or "write". */
  swapLabel?: string;
};

export default function SortVisualizer({
  title,
  description,
  problem,
  example,
  explanation,
  timeComplexity = "O(n²)",
  spaceComplexity = "O(1)",
  defaultValues,
  buildSteps,
  specialLabel,
  swapLabel = "swap",
}: SortVisualizerProps) {
  const idSeed = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  const makeItems = (values: number[]): SortItem[] => {
    const seed = idSeed.current;
    idSeed.current += 1;
    return values.map((value, index) => ({
      id: `sort-${seed}-${index}`,
      value,
    }));
  };

  const [input, setInput] = useState(defaultValues.join(", "));
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<SortStep[]>(() =>
    buildSteps(makeItems(defaultValues)),
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);

  const currentStep = steps[stepIndex];
  const isAtEnd = stepIndex >= steps.length - 1;
  const progress =
    steps.length <= 1 ? 0 : (stepIndex / (steps.length - 1)) * 100;

  useEffect(() => {
    if (!isPlaying) return;
    if (isAtEnd) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(
      () => setStepIndex((index) => Math.min(index + 1, steps.length - 1)),
      BASE_STEP_MS / speed,
    );

    return () => window.clearTimeout(timer);
  }, [isPlaying, isAtEnd, speed, steps.length]);

  const startNewRun = (values: number[]) => {
    setSteps(buildSteps(makeItems(values)));
    setStepIndex(0);
    setIsPlaying(false);
    setError(null);
  };

  const applyInput = () => {
    const parsed = parseSortValues(input);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    setInput(parsed.values.join(", "));
    startNewRun(parsed.values);
  };

  const shuffle = () => {
    const size = Math.min(
      Math.max(steps[0].items.length, SORT_LIMITS.minItems),
      SORT_LIMITS.maxItems,
    );
    const values = Array.from(
      { length: size },
      () => Math.floor(Math.random() * (SORT_LIMITS.maxValue - 1)) + 1,
    );
    setInput(values.join(", "));
    startNewRun(values);
  };

  const reset = () => {
    const values = steps[0].items.map((item) => item.value);
    setInput(values.join(", "));
    startNewRun(values);
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isAtEnd) setStepIndex(0);
    setIsPlaying(true);
  };

  const previousStep = () => {
    setIsPlaying(false);
    setStepIndex((index) => Math.max(index - 1, 0));
  };

  const nextStep = () => {
    setIsPlaying(false);
    setStepIndex((index) => Math.min(index + 1, steps.length - 1));
  };

  const sliderNumber = (value: number | readonly number[]) =>
    typeof value === "number" ? value : Number(value[0] ?? 0);

  const jumpToStep = (value: number | readonly number[]) => {
    setIsPlaying(false);
    setStepIndex(Math.round(sliderNumber(value)));
  };

  const maxValue = Math.max(...currentStep.items.map((item) => item.value), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="flex gap-2 pt-2">
          <Badge variant="default" className="h-7 px-3 text-sm">
            Time: {timeComplexity}
          </Badge>
          <Badge variant="default" className="h-7 px-3 text-sm">
            Space: {spaceComplexity}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p>
          <span className="text-orange-400">Problem</span> : {problem}
        </p>
        <p>
          <span className="text-sky-500">Example</span> : {example}
        </p>

        <h2 className="text-emerald-500">Explanation</h2>
        <p className="bg-lime-200 text-black font-medium p-3 rounded-lg">
          {explanation}
        </p>

        <FieldGroup className="pt-2">
          <FieldSet>
            <FieldLabel>Array values</FieldLabel>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") applyInput();
                }}
                placeholder="e.g. 5, 1, 4, 2, 8, 3"
                aria-invalid={Boolean(error)}
              />
              <div className="flex gap-2">
                <Button type="button" onClick={applyInput}>
                  Apply
                </Button>
                <Button type="button" variant="outline" onClick={shuffle}>
                  Shuffle
                </Button>
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <p className="text-xs text-muted-foreground">
              Use {SORT_LIMITS.minItems}–{SORT_LIMITS.maxItems} whole numbers
              from {SORT_LIMITS.minValue} to {SORT_LIMITS.maxValue}.
            </p>
          </FieldSet>
        </FieldGroup>

        <div className="space-y-4 border-t pt-4">
          <div className="flex h-64 items-end justify-center gap-2 overflow-x-auto rounded-xl border bg-muted/30 px-3 pt-8 pb-4">
            {currentStep.items.map((item, index) => {
              const isSwapped = currentStep.swap.includes(index);
              const isSpecial = currentStep.special.includes(index);
              const isActive = currentStep.active.includes(index);
              const isSorted =
                currentStep.sorted?.includes(index) ||
                index < currentStep.sortedPrefix ||
                index >= currentStep.items.length - currentStep.sortedSuffix;
              const isLifted = isSwapped || isActive;
              const height = 28 + (item.value / maxValue) * 140;

              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={false}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: isLifted ? -10 : 0,
                          scale: isSwapped ? 1.04 : 1,
                        }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : {
                          layout: {
                            type: "spring",
                            stiffness: 340,
                            damping: 28,
                          },
                          y: { type: "spring", stiffness: 420, damping: 30 },
                          scale: {
                            type: "spring",
                            stiffness: 420,
                            damping: 30,
                          },
                        }
                  }
                  className="relative flex h-full min-w-7 max-w-14 flex-1 flex-col items-center justify-end gap-1"
                  style={{ zIndex: isLifted || isSpecial ? 2 : 1 }}
                >
                  <span
                    className={cn(
                      "text-xs font-semibold tabular-nums transition-colors",
                      isSwapped
                        ? "text-amber-600 dark:text-amber-400"
                        : isSpecial
                          ? "text-violet-600 dark:text-violet-400"
                          : isActive
                            ? "text-sky-600 dark:text-sky-400"
                            : isSorted
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-muted-foreground",
                    )}
                  >
                    {item.value}
                  </span>
                  <div
                    className={cn(
                      "w-full rounded-t-md border-2 transition-colors",
                      isSwapped
                        ? "border-amber-500 bg-amber-500/35 shadow-lg shadow-amber-500/20 dark:bg-amber-400/30"
                        : isSpecial
                          ? "border-violet-500 bg-violet-500/25"
                          : isActive
                            ? "border-sky-500 bg-sky-500/25"
                            : isSorted
                              ? "border-emerald-500/70 bg-emerald-500/20"
                              : "border-border bg-muted-foreground/15",
                    )}
                    style={{ height: `${height}px` }}
                  />
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {index}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            {specialLabel && (
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-violet-500" />
                {specialLabel}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-sky-500" />
              compare
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-amber-500" />
              {swapLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-emerald-500" />
              sorted
            </span>
          </div>

          <div
            aria-live="polite"
            className="space-y-2 rounded-lg bg-muted/50 p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">{currentStep.status}</span>
              <span className="text-sm tabular-nums text-muted-foreground">
                {currentStep.comparisons} comparisons · {currentStep.swaps}{" "}
                {swapLabel}s
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {currentStep.message}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Step {stepIndex + 1} of {steps.length}
              </span>
              <span className="tabular-nums">{Math.round(progress)}%</span>
            </div>
            <Slider
              value={[stepIndex]}
              min={0}
              max={Math.max(steps.length - 1, 0)}
              step={1}
              aria-label={`${title} step`}
              onValueChange={jumpToStep}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={togglePlay}>
              {isPlaying ? "Pause" : isAtEnd ? "Replay" : "Play"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={stepIndex === 0}
              onClick={previousStep}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isAtEnd}
              onClick={nextStep}
            >
              Next
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              Reset
            </Button>

            <div className="ml-auto flex min-w-52 items-center gap-2">
              <span className="text-xs text-muted-foreground">Speed</span>
              <div className="w-24">
                <Slider
                  value={[speed]}
                  min={0.5}
                  max={3}
                  step={0.5}
                  aria-label="Playback speed"
                  onValueChange={(value) =>
                    setSpeed(Math.max(0.5, sliderNumber(value)))
                  }
                />
              </div>
              <span className="w-8 text-xs tabular-nums text-muted-foreground">
                {speed}×
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
