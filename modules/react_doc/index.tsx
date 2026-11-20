"use client";

import { useMemo, useState } from "react";
import DifficultyFilter, {
  type DifficultyFilterValue,
} from "./components/DifficultyFilter";
import DocCard from "./components/DocCard";
import SearchBox from "./components/SearchBox";
import { topics } from "./topics";

export default function React_DocRoot() {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>("all");

  const visibleTopics = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return topics
      .map((topic) => ({
        topic,
        items: topic.items.filter((item) => {
          if (difficulty !== "all" && item.difficulty !== difficulty)
            return false;
          if (!needle) return true;

          return [
            topic.title,
            topic.summary,
            item.title,
            item.purpose,
            item.code,
            item.interviewQ.question,
            item.interviewQ.answer,
            ...item.advantages,
            ...item.disadvantages,
            ...item.whenToUse,
            ...item.whenNotToUse,
          ]
            .join(" ")
            .toLowerCase()
            .includes(needle);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [query, difficulty]);

  const totalItems = topics.reduce((sum, topic) => sum + topic.items.length, 0);
  const visibleItems = visibleTopics.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );

  return (
    <section className="p-4">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            React &amp; Next.js Interview Prep
          </h1>
          <p className="text-sm text-muted-foreground">
            {topics.length} topics · {totalItems} concepts
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <SearchBox value={query} onChange={setQuery} />
          <DifficultyFilter value={difficulty} onChange={setDifficulty} />
        </div>

        <p className="text-xs text-muted-foreground">
          Showing {visibleItems} of {totalItems} concepts
        </p>

        <div className="space-y-10">
          {visibleTopics.map(({ topic, items }) => (
            <section key={topic.id} className="space-y-3">
              <header className="space-y-1 border-b border-border pb-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold tracking-tight">
                    {topic.title}
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {topic.category}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{topic.summary}</p>
              </header>

              <div className="space-y-4">
                {items.map((item) => (
                  <DocCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}

          {visibleItems === 0 && (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No concepts match this search and difficulty filter.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
