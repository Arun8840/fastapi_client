"use client";

import { useState } from "react";
import type { Difficulty, DocItem } from "../types";

const difficultyStyles: Record<Difficulty, string> = {
  junior: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  mid: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  senior: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const bulletStyles = {
  good: "bg-emerald-500",
  bad: "bg-rose-500",
  neutral: "bg-sky-500",
} as const;

interface BulletListProps {
  title: string;
  items: string[];
  tone: keyof typeof bulletStyles;
}

function BulletList({ title, items, tone }: BulletListProps) {
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h4>
      <ul className="space-y-1">
        {items.map((entry) => (
          <li
            key={`${title}-${entry}`}
            className="flex gap-2 text-sm leading-relaxed"
          >
            <span
              aria-hidden="true"
              className={`mt-1.5 size-1.5 shrink-0 rounded-full ${bulletStyles[tone]}`}
            />
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface DocCardProps {
  item: DocItem;
}

export default function DocCard({ item }: DocCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      id={item.id}
      className="rounded-xl border border-border bg-card text-card-foreground shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
          <p className="text-xs text-muted-foreground">{item.language}</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${difficultyStyles[item.difficulty]}`}
        >
          {item.difficulty}
        </span>
      </header>

      <div className="space-y-5 p-4">
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Purpose
          </h4>
          <p className="text-sm leading-relaxed">{item.purpose}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <BulletList title="Advantages" items={item.advantages} tone="good" />
          <BulletList
            title="Disadvantages / Pitfalls"
            items={item.disadvantages}
            tone="bad"
          />
          <BulletList
            title="When to use"
            items={item.whenToUse}
            tone="neutral"
          />
          <BulletList
            title="When not to use"
            items={item.whenNotToUse}
            tone="neutral"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Code example
            </h4>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy code for ${item.title}`}
              className="rounded-md border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs leading-relaxed">
            <code className="font-mono">{item.code}</code>
          </pre>
        </div>

        <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Interview question
          </h4>
          <p className="text-sm font-medium">{item.interviewQ.question}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {item.interviewQ.answer}
          </p>
        </div>
      </div>
    </article>
  );
}
