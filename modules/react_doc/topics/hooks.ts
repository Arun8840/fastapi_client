import type { DocTopic } from "../types";

const hooksTopic: DocTopic = {
  id: "hooks-essential-api",
  title: "React Hooks in Depth",
  category: "React",
  summary:
    "Interview-focused coverage of the core React 19 hooks, including dependency arrays, stale closures, memoization discipline, and reusable hook design.",
  items: [
    {
      id: "hooks-usestate",
      title: "useState",
      purpose:
        "Declares a piece of local component state that persists across renders. The setter schedules a re-render and accepts either a next value or an updater function that receives the pending state. In React 19, lazy initializers and functional updates remain the recommended way to avoid repeated work and stale values.",
      advantages: [
        "Minimal API with automatic re-rendering whenever the setter is called.",
        "Functional updaters read the latest pending state, avoiding stale queued updates.",
        "Lazy initializer functions keep expensive initial computation off subsequent renders.",
        "Works with discriminated unions for precise state-machine modeling.",
      ],
      disadvantages: [
        "Each setter call schedules a render, so rapid unrelated updates can add work.",
        "Cannot be called conditionally or outside a component or custom hook.",
        "Object state requires manual spreading to update a single field immutably.",
        "Derived values placed in state can drift out of sync with props.",
      ],
      whenToUse: [
        "Local UI state such as inputs, toggles, counters, and open or closed flags.",
        "When the next value depends on the previous one and an updater function is used.",
        "When initialization is expensive and a lazy initializer is supplied.",
      ],
      whenNotToUse: [
        "When the value can be derived from props or other state during render.",
        "When several distant components need the same value; prefer context or a store.",
        "When every keystroke must immediately synchronize with a remote server.",
      ],
      code: `"use client";

import { useState } from "react";

export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState(() => start);
  const [step, setStep] = useState(1);

  function increment() {
    setCount((current) => current + step);
  }

  return (
    <section>
      <output aria-live="polite">{count}</output>
      <button onClick={increment}>Add {step}</button>
      <button onClick={() => setStep((current) => current + 1)}>Increase step</button>
      <button onClick={() => setCount(() => start)}>Reset</button>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the difference between setCount(1) and setCount(current => current + 1), and what causes a stale closure?",
        answer:
          "The direct form replaces state with a fixed value, while the updater receives the newest pending state, which matters when several updates are queued or a callback is captured by a timer or effect. A stale closure occurs when a function created in one render keeps reading a variable from that render after the value has changed. Use functional updaters for derived state, declare all reactive values in dependency arrays, or read a ref at call time when you need the latest imperative value.",
      },
      difficulty: "junior",
    },
    {
      id: "hooks-useeffect",
      title: "useEffect",
      purpose:
        "Synchronizes a component with an external system such as a subscription, timer, or imperative browser API. React runs setup after commit and cleanup before the next setup and on unmount. Dependencies control when the effect re-runs, and React 19.2 useEffectEvent can hold event-like callbacks without forcing unnecessary resubscriptions.",
      advantages: [
        "Centralizes subscription setup with symmetric cleanup.",
        "The dependency array makes the synchronization inputs explicit.",
        "useEffectEvent keeps non-reactive callbacks out of dependency arrays while reading current props.",
        "Strict Mode double-invokes effects in development to expose missing cleanup.",
      ],
      disadvantages: [
        "Omitted dependencies cause stale values; overly broad dependencies cause resubscribe churn.",
        "Using effects to derive state adds an extra render and can produce visible flicker.",
        "Cleanup mistakes lead to leaks, duplicate listeners, or out-of-order responses.",
        "Effects do not run during server rendering, so they cannot shape server HTML.",
      ],
      whenToUse: [
        "Subscribing to external stores, WebSockets, or browser events.",
        "Syncing with timers, observers, or third-party imperative widgets.",
        "Fetching data in a client-only component when no data layer exists.",
      ],
      whenNotToUse: [
        "To compute values that are already derivable during render.",
        "To transform data before rendering; derive it directly instead.",
        "When a layout measurement must complete before paint; use useLayoutEffect.",
      ],
      code: `"use client";

import { useEffect, useEffectEvent, useState } from "react";

export function Ticker({ step }: { step: number }) {
  const [elapsed, setElapsed] = useState(0);

  const onTick = useEffectEvent(() => {
    setElapsed((current) => current + step);
  });

  useEffect(() => {
    const id = window.setInterval(() => onTick(), 1000);
    return () => window.clearInterval(id);
  }, []);

  return <output>{elapsed} seconds elapsed</output>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How do dependency arrays relate to stale closures, and when is useEffectEvent appropriate?",
        answer:
          "Every reactive value read inside an effect belongs in its dependency array; omitting one leaves the effect reading the value from the render when it last ran. That creates a stale closure in long-lived callbacks such as intervals and subscriptions. useEffectEvent is for logic that is conceptually an event fired by an effect: it always sees the latest props and state, is omitted from dependencies, and must only be called from effects in the same component.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-useref",
      title: "useRef",
      purpose:
        "Returns a mutable ref object whose current property survives renders without scheduling one. React 19 requires an explicit initial value, treats ref as an ordinary prop on function components, and supports cleanup functions returned from callback refs. Refs are an escape hatch for imperative work, not a replacement for state.",
      advantages: [
        "Holds DOM nodes, timer ids, or previous values without triggering re-renders.",
        "Stable identity makes the ref safe to capture in long-lived handlers or effects.",
        "React 19 removes most forwardRef boilerplate because ref is a regular prop.",
        "Callback refs may return a cleanup function that React calls on detach.",
      ],
      disadvantages: [
        "Mutating current does not schedule a render, so visible UI can lag behind.",
        "Reading or writing current during render breaks purity under concurrent rendering.",
        "Using refs for displayed data hides the update from React and its DevTools.",
        "Calling useRef with no argument is no longer supported in React 19.",
      ],
      whenToUse: [
        "Focusing an input or measuring an element before paint.",
        "Keeping a timer id, observer, or imperative handle across renders.",
        "Exposing imperative methods to a parent together with useImperativeHandle.",
      ],
      whenNotToUse: [
        "For any value that must appear in the rendered output; use state instead.",
        "For data that can be recomputed during render.",
        "As a way to silence dependency-array warnings without fixing the real cause.",
      ],
      code: `"use client";

import { useEffect, useRef, useState } from "react";

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);
    const timer = timerRef.current;
    return () => window.clearInterval(timer);
  }, []);

  function stop() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  return (
    <section>
      <output>{seconds}</output>
      <button onClick={stop}>Stop</button>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does React 19 require an initial useRef value, and when should a ref be preferred over state?",
        answer:
          "The no-argument overload was removed, so pass null or another explicit initial value even for DOM refs. A ref is appropriate for imperative handles and values that must not cause renders, such as timer ids or node references. Anything the UI displays belongs in state, because mutating a ref does not schedule a render and reading it during render is unsafe.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-usememo",
      title: "useMemo",
      purpose:
        "Caches the result of a pure calculation between renders until its dependencies change. It is a performance hint rather than a semantic guarantee, and React may discard the cache to reclaim memory. React Compiler can often insert equivalent memoization automatically, so useMemo should not be applied prematurely.",
      advantages: [
        "Avoids repeating expensive pure calculations on unrelated re-renders.",
        "Preserves object identity when passing values to memoized children.",
        "The dependency array documents which inputs affect the result.",
      ],
      disadvantages: [
        "Premature use adds comparison cost and cognitive overhead with no measured benefit.",
        "Omitted dependencies produce stale results that are difficult to trace.",
        "The cache is not guaranteed, so correctness must never depend on it.",
        "The computation must stay pure, with no side effects or subscriptions inside it.",
      ],
      whenToUse: [
        "Sorting, filtering, or aggregating large arrays on every render.",
        "Stabilizing an object passed to a memoized child or used as a context value.",
        "After profiling shows that the calculation is an actual bottleneck.",
      ],
      whenNotToUse: [
        "For cheap arithmetic or small arrays where React Compiler already helps.",
        "For side effects, fetching, or anything that mutates external data.",
        "As a substitute for sensible component boundaries or stable keys.",
      ],
      code: `"use client";

import { useMemo, useState } from "react";

type Row = { id: number; name: string; active: boolean };

export function SearchableList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");

  const visibleRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => row.active && row.name.toLowerCase().includes(needle));
  }, [rows, query]);

  return (
    <section>
      <input value={query} onChange={(event) => setQuery(event.target.value)} />
      <ul>
        {visibleRows.map((row) => (
          <li key={row.id}>{row.name}</li>
        ))}
      </ul>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Is useMemo a guaranteed cache, and what happens when a dependency is missing?",
        answer:
          "No, React treats useMemo as a hint and may throw away cached values, so the UI must remain correct without it. Omitting a dependency leaves a stale result when that input changes, similar to a stale closure in an effect. With React Compiler enabled, many manual useMemo calls are unnecessary, so profile before adding them.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-usecallback",
      title: "useCallback",
      purpose:
        "Returns the same function reference until its dependencies change. It matters when a handler is passed to a memoized child or used as a dependency of another hook. React Compiler can memoize many handlers automatically, so useCallback should not be added preemptively.",
      advantages: [
        "Stable identity prevents needless re-renders of memoized children.",
        "Avoids resubscribing when a callback is an effect dependency.",
        "Dependency arrays make the captured props and state explicit.",
      ],
      disadvantages: [
        "Outdated dependencies capture stale props or state.",
        "Adds allocation and comparison overhead when no child is memoized.",
        "React Compiler often makes the wrapper redundant.",
        "Does not replace useEffectEvent for event-like logic inside effects.",
      ],
      whenToUse: [
        "Passing handlers to React.memo or memoized custom components.",
        "Using a callback as a dependency of useEffect or useMemo.",
        "When a third-party API requires a referentially stable function.",
      ],
      whenNotToUse: [
        "For inline handlers on plain DOM elements with no memoized child.",
        "To silence a lint rule instead of correcting the real dependency.",
        "When profiling shows no benefit from a stable reference.",
      ],
      code: `"use client";

import { memo, useCallback, useState } from "react";

const SaveButton = memo(function SaveButton({ onSave }: { onSave: (value: string) => void }) {
  return <button onClick={() => onSave("draft")}>Save</button>;
});

export function Editor() {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState("");

  const handleSave = useCallback((text: string) => {
    setSaved(text);
  }, []);

  return (
    <section>
      <input value={value} onChange={(event) => setValue(event.target.value)} />
      <SaveButton onSave={handleSave} />
      <p>Saved: {saved}</p>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question: "Does useCallback always improve performance?",
        answer:
          "No, it pays off only when a stable reference prevents real work, such as re-rendering a memoized child or re-running an effect. Otherwise the extra allocation and dependency checks make the code slightly heavier. React Compiler often memoizes callbacks for you, so profile first and watch for stale captures when dependencies are wrong.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-usecontext",
      title: "useContext",
      purpose:
        "Reads the nearest value published by a context created with createContext. React 19 allows rendering the context itself with a value prop instead of Context.Provider, and the use API can read context during render. Every consumer re-renders when the provided value changes identity, so value stability matters.",
      advantages: [
        "Avoids threading props through intermediate components that do not use them.",
        "React 19 supports the shorter context provider syntax.",
        "The use API can read context in conditionals and loops where hooks cannot.",
        "Works across server component and client component boundaries.",
      ],
      disadvantages: [
        "All consumers re-render when any part of the value changes.",
        "A fresh object literal in the provider invalidates every consumer on each render.",
        "Context is not a store and has no selectors, actions, or async caching.",
        "Heavy use makes components harder to reuse and test in isolation.",
      ],
      whenToUse: [
        "Theme, locale, authentication, or feature flags needed deep in the tree.",
        "Sharing an imperative API such as a toast or form controller.",
        "Supplying server-fetched data to a client subtree through a provider.",
      ],
      whenNotToUse: [
        "For high-frequency state such as cursor positions or drag offsets.",
        "When only one direct child needs the value; pass a prop instead.",
        "As a replacement for a store with selectors and request deduplication.",
      ],
      code: `"use client";

import { createContext, use, useState } from "react";

type Theme = "light" | "dark";
const ThemeContext = createContext<Theme>("light");

export function ThemeApp() {
  const [theme, setTheme] = useState<Theme>("light");
  return (
    <ThemeContext value={theme}>
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
        Toggle theme
      </button>
      <ThemedPanel />
    </ThemeContext>
  );
}

function ThemedPanel() {
  const theme = use(ThemeContext);
  return <section data-theme={theme}>Current theme: {theme}</section>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why did my context consumers re-render when only one field of the value changed?",
        answer:
          "Consumers re-render whenever the context value changes by Object.is, so a new object on each provider render invalidates all of them. Split unrelated values into separate contexts, memoize the object with useMemo, or use a store with selectors for fine-grained subscriptions. React 19 use reads the same value and does not change propagation behavior.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-usereducer",
      title: "useReducer",
      purpose:
        "Moves state transitions into a pure reducer that receives the current state and an action and returns the next state. It is most valuable when several actions update related fields or when transitions depend on previous state. The dispatch function has a stable identity and can be passed down without changing on every render.",
      advantages: [
        "Centralizes transition logic and makes it easy to test without rendering.",
        "Stable dispatch avoids unnecessary re-renders of consumers.",
        "Handles several related fields as one atomic update.",
        "Actions can be logged or replayed for debugging.",
      ],
      disadvantages: [
        "More boilerplate than useState for a single value.",
        "Reducers must be pure, so fetching and side effects belong elsewhere.",
        "Can be overkill for independent local state.",
        "Large reducers need clear action naming to stay readable.",
      ],
      whenToUse: [
        "Form wizards, undo stacks, or state machines with distinct transitions.",
        "When many events update the same object or array.",
        "When transition logic should be tested in isolation.",
      ],
      whenNotToUse: [
        "For a single boolean, counter, or text input.",
        "When updates are naturally independent and local.",
        "To run async side effects directly inside the reducer.",
      ],
      code: `"use client";

import { useReducer } from "react";

type State = { value: number; history: number[] };
type Action = { type: "increment" } | { type: "decrement" } | { type: "reset" };

const initialState: State = { value: 0, history: [] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "increment":
      return { value: state.value + 1, history: [...state.history, state.value + 1] };
    case "decrement":
      return { value: state.value - 1, history: [...state.history, state.value - 1] };
    case "reset":
      return initialState;
  }
}

export function Stepper() {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <section>
      <button onClick={() => dispatch({ type: "decrement" })}>Minus</button>
      <output>{state.value}</output>
      <button onClick={() => dispatch({ type: "increment" })}>Plus</button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
      <p>Changes: {state.history.length}</p>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question: "When would you choose useReducer over useState?",
        answer:
          "Choose useReducer when several actions share the same state shape or the next state depends on a sequence of transitions, such as a wizard or undo stack. The reducer is pure, so it can be tested directly, and dispatch stays stable across renders. For a single independent value, useState is simpler and clearer.",
      },
      difficulty: "mid",
    },
    {
      id: "hooks-uselayouteffect",
      title: "useLayoutEffect",
      purpose:
        "Runs synchronously after React has updated the DOM but before the browser paints. Use it when a measurement or imperative mutation must land in the same frame to avoid visible flicker. It cannot run during server rendering, so server-rendered markup must not depend on its measurements.",
      advantages: [
        "Applies DOM measurements or mutations before paint, avoiding flicker.",
        "Runs after commit for the specific render that scheduled it.",
        "Shares cleanup semantics with useEffect.",
      ],
      disadvantages: [
        "Blocks painting, so expensive work delays what the user sees.",
        "Cannot run on the server and may contribute to hydration mismatches.",
        "Rarely necessary; useEffect handles most synchronization needs.",
        "Forces synchronous layout reads that can hurt performance.",
      ],
      whenToUse: [
        "Positioning tooltips or popovers against a measured anchor element.",
        "Reading element dimensions or scroll offsets before revealing UI.",
        "Integrating a library that must mutate layout before paint.",
      ],
      whenNotToUse: [
        "For data fetching or subscriptions with no layout impact.",
        "For visual behavior that can be expressed in CSS.",
        "When identical server and client markup is required before hydration.",
      ],
      code: `"use client";

import { useLayoutEffect, useRef, useState } from "react";

export function MeasuredBox() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const node = boxRef.current;
    if (!node) return;
    setHeight(node.getBoundingClientRect().height);
  }, []);

  return (
    <>
      <div ref={boxRef}>Resize this box</div>
      <output>Height: {height}px</output>
    </>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How does useLayoutEffect differ from useEffect, and what is the server-rendering caveat?",
        answer:
          "useLayoutEffect fires synchronously after DOM mutations and before paint, while useEffect runs after the browser has painted, so useEffect suits most non-urgent work. A layout effect cannot run on the server and has no measurements available in server HTML, which can cause hydration mismatches if markup depends on them. Restrict it to cases where a one-frame flicker would be visible.",
      },
      difficulty: "senior",
    },
    {
      id: "hooks-custom",
      title: "Custom Hooks",
      purpose:
        "A custom hook is a function named with use that calls other hooks to package reusable stateful logic. It does not share state by itself; every call gets independent state and must obey the top-level call rules. In React 19, custom hooks commonly wrap context reads, ref-based imperative APIs, or effect events.",
      advantages: [
        "Reuses stateful logic without adding wrapper components to the tree.",
        "Keeps subscriptions and their cleanup in one testable place.",
        "Each consumer receives isolated state and independent cleanup.",
        "Composes built-in hooks into a domain-specific API.",
      ],
      disadvantages: [
        "Conditional calls inside the hook break the rules of hooks.",
        "Can hide too much complexity behind an opaque abstraction.",
        "Each call creates its own state, so real sharing needs context or a store.",
        "Naming mistakes can defeat lint checks for hook usage.",
      ],
      whenToUse: [
        "Subscribing to the same external source in multiple components.",
        "Encapsulating form fields, media queries, or timer logic.",
        "Grouping related state and effects behind one cohesive API.",
      ],
      whenNotToUse: [
        "For pure utilities that call no hooks; use a normal function.",
        "When exactly one shared instance is required; use context or a store.",
        "To bury unrelated logic inside a single catch-all hook.",
      ],
      code: `"use client";

import { useState } from "react";

function useToggle(initial = false) {
  const [value, setValue] = useState(initial);

  function toggle() {
    setValue((current) => !current);
  }

  function set(next: boolean) {
    setValue(next);
  }

  return { value, toggle, set } as const;
}

export function Disclosure({ title }: { title: string }) {
  const { value: open, toggle } = useToggle(false);
  return (
    <section>
      <button onClick={toggle} aria-expanded={open}>{title}</button>
      {open && <p>Details for {title}</p>}
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question: "Do two components using the same custom hook share state?",
        answer:
          "No, each call creates its own independent state because the hook simply invokes useState or useReducer inside the calling component. Share state through props, context, or an external store such as Zustand. Custom hooks must start with use and only call other hooks at the top level so React can preserve hook order.",
      },
      difficulty: "mid",
    },
  ],
};

export default hooksTopic;
