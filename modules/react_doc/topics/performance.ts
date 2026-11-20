import type { DocTopic } from "../types";

const performanceTopic: DocTopic = {
  id: "performance-optimization",
  title: "React Performance",
  category: "React",
  summary:
    "Memoization, lazy loading, Suspense, code splitting, and virtualization techniques that keep React apps responsive.",
  items: [
    {
      id: "performance-react-memo",
      title: "React.memo",
      purpose:
        "Skip re-rendering a function component when its props are shallowly equal, reducing wasted work in frequently updated trees.",
      advantages: [
        "Avoids re-rendering pure subtrees when a parent updates for unrelated reasons",
        "Works with any function component and accepts an optional custom comparison function",
        "Effective on leaf components that receive stable primitive props",
        "Can noticeably improve responsiveness of large lists and dashboards",
      ],
      disadvantages: [
        "Shallow comparison fails when props are new object, array, or function identities each render",
        "Adds prop comparison cost and memory overhead for every memoized element",
        "Context consumers still re-render when the context value changes",
        "An incorrect custom comparer can leave stale UI on screen",
      ],
      whenToUse: [
        "Rendering many pure rows, cards, or cells with stable props",
        "A parent re-renders often while a child's inputs rarely change",
        "The React Profiler shows repeated renders of costly leaf components",
      ],
      whenNotToUse: [
        "Components that already render in a fraction of a millisecond",
        "Props are freshly created objects or callbacks on every parent render",
        "Components driven by context or external mutable state",
      ],
      code: `"use client";

import { memo, useCallback, useState } from "react";

type RowProps = {
  item: { id: number; label: string };
  onSelect: (id: number) => void;
};

const ITEMS = [
  { id: 1, label: "Alpha" },
  { id: 2, label: "Beta" },
];

const Row = memo(function Row({ item, onSelect }: RowProps) {
  return (
    <li>
      <button onClick={() => onSelect(item.id)}>{item.label}</button>
    </li>
  );
});

export default function MemoList() {
  const [selected, setSelected] = useState<number | null>(null);
  const [clicks, setClicks] = useState(0);
  const handleSelect = useCallback((id: number) => setSelected(id), []);

  return (
    <div>
      <p>Selected: {selected ?? "none"}</p>
      <button onClick={() => setClicks((n) => n + 1)}>
        Parent clicks: {clicks}
      </button>
      <ul>
        {ITEMS.map((item) => (
          <Row key={item.id} item={item} onSelect={handleSelect} />
        ))}
      </ul>
    </div>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "When does React.memo actually prevent a re-render, and why might it appear to do nothing?",
        answer:
          "It compares old and new props with Object.is and skips rendering only if every prop is equal. Inline object literals, arrays, and arrow functions get new identities on each parent render, so the comparison fails; pair it with useCallback/useMemo or hoist constants. It also cannot block re-renders caused by context changes or by the component's own state updates, and the comparison itself costs time, so memo is not free.",
      },
      difficulty: "mid",
    },
    {
      id: "performance-react-lazy",
      title: "lazy",
      purpose:
        "Defer loading a component module until it is first rendered so its code is fetched as a separate chunk.",
      advantages: [
        "Reduces initial JavaScript download, parse, and compile time",
        "Loads heavy features only when the user actually opens them",
        "Pairs naturally with Suspense fallbacks and route-level boundaries",
        "Bundlers create a separate chunk for each dynamic import automatically",
      ],
      disadvantages: [
        "The lazy component must be rendered inside a Suspense boundary",
        "Adds a network round trip and a visible loading state",
        "The imported module must have a default export or be explicitly remapped",
        "Over-splitting creates request waterfalls and slows repeat navigation",
      ],
      whenToUse: [
        "Charts, editors, maps, or admin screens hidden behind a tab",
        "Features used by only a minority of visitors",
        "When bundle analysis shows a large initial payload",
      ],
      whenNotToUse: [
        "Small components required for the first paint",
        "Components that are always rendered together in the same view",
        "Cases where any loading fallback would be unacceptable",
      ],
      code: `"use client";

import { lazy, Suspense, useState } from "react";

const Chart = lazy(() => import("./Chart"));

export default function LazyChartPage() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h1>Dashboard</h1>
      <button onClick={() => setOpen(true)}>Load chart</button>
      {open ? (
        <Suspense fallback={<p>Loading chart...</p>}>
          <Chart />
        </Suspense>
      ) : null}
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What does React.lazy expect from a dynamic import, and what happens if it fails?",
        answer:
          "lazy takes a function that returns a promise resolving to a module with a default export holding a component. It does not fetch anything until the component is first rendered, and that render suspends until the promise settles, so a Suspense boundary above it is required. A rejected import is surfaced to the nearest error boundary, which in React 19 still has to be a class component. In a Next.js App Router app these lazy chunks belong to client components.",
      },
      difficulty: "mid",
    },
    {
      id: "performance-react-suspense",
      title: "Suspense",
      purpose:
        "Declare a fallback UI while descendants suspend, covering lazy components and React 19 promises read with use.",
      advantages: [
        "Centralizes loading UI instead of threading isLoading flags through children",
        "Lets independent regions of a page resolve at their own pace",
        "Works with lazy, use(promise), and data libraries that throw promises",
        "Fallbacks can be scoped to the smallest sensible part of the layout",
      ],
      disadvantages: [
        "Fallbacks can cause layout shift if their size differs from the final content",
        "Does not catch errors; a separate error boundary is still required",
        "A parent that suspends early can create a data-fetching waterfall",
        "Recreating promises on every render in client components can loop",
      ],
      whenToUse: [
        "Wrapping lazy-loaded routes or heavy widgets",
        "Reading a promise with React 19 use in a client component",
        "Streaming independent page sections in an SSR framework",
      ],
      whenNotToUse: [
        "Handling render errors or rejected requests",
        "When a stable skeleton is impossible and flicker is worse than waiting",
        "Around every tiny component, which creates noisy loading states",
      ],
      code: `"use client";

import { Suspense, use, useState } from "react";

type User = { id: number; name: string };

async function fetchUser(id: number): Promise<User> {
  const response = await fetch(\`https://jsonplaceholder.typicode.com/users/\${id}\`);
  if (!response.ok) throw new Error("Failed to load user");
  return response.json() as Promise<User>;
}

function UserName({ userPromise }: { userPromise: Promise<User> }) {
  const user = use(userPromise);
  return <strong>{user.name}</strong>;
}

export default function SuspenseProfile() {
  const [userPromise] = useState(() => fetchUser(1));

  return (
    <section>
      <h1>Profile</h1>
      <Suspense fallback={<p>Loading user...</p>}>
        <UserName userPromise={userPromise} />
      </Suspense>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "How do Suspense, lazy, and the React 19 use API work together?",
        answer:
          "Suspense renders its fallback whenever a descendant suspends, meaning it reads a promise that is not yet resolved. lazy suspends while loading a component chunk, and use suspends while reading a promise or context during render. Because use unwraps a promise directly, you can pass the promise down as a prop and keep the boundary near the UI it controls. Multiple boundaries let sections stream independently, but a single boundary high in the tree blocks everything below it, and errors always go to error boundaries instead.",
      },
      difficulty: "mid",
    },
    {
      id: "performance-react-code-splitting",
      title: "Code Splitting",
      purpose:
        "Break one large bundle into smaller chunks fetched on demand to reduce time to first interaction.",
      advantages: [
        "Smaller initial bundle and faster first render",
        "Route-level boundaries are easy for modern bundlers to optimize",
        "Frequently used chunks stay cached across navigations",
        "Large features can ship without penalizing every visitor",
      ],
      disadvantages: [
        "More HTTP requests and possible request waterfalls",
        "Requires deliberate loading states and prefetch rules",
        "Shared dependencies can be duplicated across chunks with poor boundaries",
        "Splitting too finely adds overhead and operational complexity",
      ],
      whenToUse: [
        "Distinct routes or tabbed sections with heavy dependencies",
        "When a large library is used by only one screen",
        "Applications with a long tail of rarely visited features",
      ],
      whenNotToUse: [
        "Small apps that fit comfortably in a single bundle",
        "Code required for the very first paint",
        "Cases where every chunk would be fetched together anyway",
      ],
      code: `"use client";

import { lazy, Suspense, useState } from "react";

const Analytics = lazy(() => import("./Analytics"));
const Settings = lazy(() => import("./Settings"));

type Tab = "overview" | "analytics" | "settings";
const TABS: Tab[] = ["overview", "analytics", "settings"];

export default function SplitDashboard() {
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <section>
      <nav>
        {TABS.map((name) => (
          <button key={name} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>
      <Suspense fallback={<p>Loading section...</p>}>
        {tab === "analytics" ? <Analytics /> : null}
        {tab === "settings" ? <Settings /> : null}
        {tab === "overview" ? <p>Welcome to the overview.</p> : null}
      </Suspense>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "How is code splitting different from tree shaking, and how do you avoid making splitting slower?",
        answer:
          "Tree shaking removes unused exports at build time, while code splitting keeps used code but divides it into chunks loaded at runtime. Route-level or interaction-level boundaries work best; splitting every component creates many small requests and waterfalls. Prefetch likely next chunks on hover or idle, inspect the bundle with an analyzer, and watch out for one heavy shared dependency pulling itself into many chunks.",
      },
      difficulty: "mid",
    },
    {
      id: "performance-react-virtualization",
      title: "Virtualization",
      purpose:
        "Render only the rows inside and near the scrolling viewport so very large lists stay fast.",
      advantages: [
        "Keeps DOM node count bounded regardless of dataset size",
        "Cuts layout, paint, and memory cost for long feeds and tables",
        "Scales to huge datasets, especially with measured-height libraries",
        "Composes well with memoized row components",
      ],
      disadvantages: [
        "Requires scroll math, overscan, and careful sticky header handling",
        "Browser find-in-page cannot see unmounted rows",
        "Variable row heights need measurement and can cause scroll jumps",
        "Keyboard navigation and accessibility need extra attention",
      ],
      whenToUse: [
        "Lists or grids with hundreds or thousands of rows",
        "Dense tables, feeds, or dropdowns with expensive row content",
        "When profiling shows scroll jank caused by DOM size",
      ],
      whenNotToUse: [
        "Short lists that already render cheaply",
        "Content that must be fully in the DOM for printing or SEO",
        "Rows with wildly unpredictable heights and no measurement support",
      ],
      code: `"use client";

import { useState } from "react";

const ROW_HEIGHT = 32;
const VIEWPORT_HEIGHT = 320;
const OVERSCAN = 4;

type Props = { items: string[] };

export default function VirtualList({ items }: Props) {
  const [scrollTop, setScrollTop] = useState(0);
  const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const count = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + OVERSCAN * 2;
  const end = Math.min(items.length, start + count);
  const visible = items.slice(start, end).map((label, offset) => ({
    label,
    index: start + offset,
  }));

  return (
    <div
      style={{ height: VIEWPORT_HEIGHT, overflowY: "auto" }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
    >
      <div style={{ height: items.length * ROW_HEIGHT, position: "relative" }}>
        {visible.map((row) => (
          <div
            key={row.index}
            style={{
              position: "absolute",
              top: row.index * ROW_HEIGHT,
              height: ROW_HEIGHT,
              width: "100%",
            }}
          >
            {row.label}
          </div>
        ))}
      </div>
    </div>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why can't you render 100,000 rows directly, and what are the trade-offs of windowing?",
        answer:
          "Every row costs DOM nodes, style recalculation, layout, paint, and memory, so scrolling becomes janky long before React itself is the bottleneck. Windowing keeps a tall spacer element for correct scroll height and mounts only the visible rows plus overscan, positioning them by offset. The costs are lost find-in-page for unmounted rows, tricky anchor scrolling, and extra work for variable heights, which is why libraries such as @tanstack/react-virtual measure rows for you.",
      },
      difficulty: "senior",
    },
  ],
};

export default performanceTopic;
