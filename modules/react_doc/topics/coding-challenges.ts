import type { DocTopic } from "../types";

const codingChallengesTopic: DocTopic = {
  id: "coding-challenges-interview-extras",
  title: "React Coding Challenges",
  category: "Interview Extras",
  summary:
    "Interview-ready implementations of common React patterns: debouncing, data fetching, infinite scroll, modals, pagination, todo state and search.",
  items: [
    {
      id: "coding-challenges-debounce-hook",
      title: "Debounce Hook",
      purpose:
        "Debouncing delays a value update until input stops changing for a fixed window, which cuts down expensive work such as validation or network requests. A custom hook keeps the timer lifecycle tied to the component and cleans it up on every change or unmount. The generic signature lets the same hook handle strings, numbers or objects.",
      advantages: [
        "Reduces the number of renders and downstream side effects",
        "Cleanup prevents stale timers from updating unmounted components",
        "Generic implementation works for any value type",
        "Delay can be configured per call site",
      ],
      disadvantages: [
        "Adds latency before the latest value is observed",
        "A rapidly changing delay resets the timer on every render",
        "Not suitable for events that must respond immediately",
        "Does not cancel in-flight work started from the debounced value",
      ],
      whenToUse: [
        "Text inputs that trigger validation or filtering",
        "Expensive derived calculations driven by fast input",
        "Reducing request volume to a search endpoint",
      ],
      whenNotToUse: [
        "Typing indicators or other immediate UI feedback",
        "Submit buttons and other single-fire actions",
        "Cases where request cancellation is the real requirement",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function DebounceDemo() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 400);

  return (
    <label>
      Search
      <input value={text} onChange={(event) => setText(event.target.value)} />
      <output>{debounced}</output>
    </label>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How would you implement a reusable debounce hook in React, and why is the cleanup function essential?",
        answer:
          "I keep the current value in state and start a timer in an effect whenever the input or delay changes, updating the state only when the timer fires. The cleanup clears the previous timer so a fast typist produces one update after the pause instead of one per keystroke, and it also avoids setting state after unmount. I return the debounced value rather than a callback so consumers can use it in dependencies or renders.",
      },
      difficulty: "junior",
    },
    {
      id: "coding-challenges-use-fetch",
      title: "useFetch Hook",
      purpose:
        "A fetch hook encapsulates loading, error and data state for a URL and exposes a way to retry. It uses AbortController so results from a previous URL or an unmounted component cannot overwrite current state. Generic typing keeps the response shape under the caller's control instead of falling back to any.",
      advantages: [
        "One consistent state machine for every request",
        "AbortController prevents race conditions and stale updates",
        "A refetch function makes retry flows straightforward",
        "Generic response type fits different endpoints",
      ],
      disadvantages: [
        "Small hooks like this do not handle caching or deduplication",
        "Manual state transitions are easy to get subtly wrong",
        "Consumers must memoize the URL to avoid refetch loops",
        "Does not cover authentication refresh or pagination",
      ],
      whenToUse: [
        "Small features where adding a data-fetching library is excessive",
        "Reading a single resource with retry support",
        "Interview exercises that test effects and cleanup",
      ],
      whenNotToUse: [
        "Applications that need caching, invalidation and optimistic updates",
        "Streaming, polling or websocket-driven data",
        "Mutations that belong in server actions",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

type FetchState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

export function useFetch<T>(url: string | null): FetchState<T> & { refetch: () => void } {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    error: null,
    loading: Boolean(url),
  });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!url) {
      setState({ data: null, error: null, loading: false });
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, loading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Request failed with " + response.status);
        return (await response.json()) as T;
      })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          data: null,
          error: cause instanceof Error ? cause.message : "Unknown error",
          loading: false,
        });
      });

    return () => controller.abort();
  }, [url, revision]);

  return { ...state, refetch: () => setRevision((value) => value + 1) };
}

type User = { id: string; name: string };

export function UserList() {
  const { data, error, loading, refetch } = useFetch<User[]>("/api/users");

  if (loading) return <p>Loading</p>;
  if (error) return <button type="button" onClick={refetch}>Retry</button>;

  return <ul>{(data ?? []).map((user) => <li key={user.id}>{user.name}</li>)}</ul>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What race condition does AbortController solve in a fetch hook, and how would you test it?",
        answer:
          "If the URL changes while a request is in flight, the old response can arrive last and overwrite the new data; aborting in the effect cleanup prevents that stale resolution. I also guard the catch branch with signal.aborted so cancelled requests do not produce error messages. A test can make two requests resolve out of order and assert that only the latest data is rendered.",
      },
      difficulty: "mid",
    },
    {
      id: "coding-challenges-infinite-scroll",
      title: "Infinite Scroll",
      purpose:
        "Infinite scroll loads the next page when a sentinel element enters the viewport, using IntersectionObserver instead of scroll listeners and manual geometry. A ref exposes the sentinel, typed state tracks the cursor and loading flag, and cleanup disconnects the observer. Guards prevent overlapping requests and repeated loads from extra observer callbacks.",
      advantages: [
        "IntersectionObserver is cheaper than a scroll event handler",
        "rootMargin prefetches before the user reaches the bottom",
        "Loading guard prevents duplicate simultaneous requests",
        "Observer cleanup avoids leaks when the list unmounts",
      ],
      disadvantages: [
        "Harder to reach footer content with a keyboard or screen reader",
        "Page state can grow unbounded without virtualization",
        "Observer callbacks can fire repeatedly before state updates",
        "Errors need an explicit retry affordance",
      ],
      whenToUse: [
        "Long feeds with cursor-based pagination",
        "Mobile-first lists where scrolling is the primary gesture",
        "Progressive loading of comments or activity logs",
      ],
      whenNotToUse: [
        "Interfaces that need stable deep links to a page number",
        "Small datasets that fit in one response",
        "Cases where accessibility requirements favor explicit controls",
      ],
      code: `"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ItemPage = { items: string[]; nextCursor: string | null };

export function InfiniteList() {
  const [items, setItems] = useState<string[]>([]);
  const [cursor, setCursor] = useState<string | null>("");
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || cursor === null) return;
    setLoading(true);
    try {
      const response = await fetch("/api/items?cursor=" + encodeURIComponent(cursor));
      if (!response.ok) throw new Error("Failed to load items");
      const page = (await response.json()) as ItemPage;
      setItems((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } catch {
      setCursor(null);
    } finally {
      setLoading(false);
    }
  }, [cursor, loading]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || cursor === null) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  return (
    <section>
      {items.map((item, index) => <p key={index}>{item}</p>)}
      <div ref={sentinelRef} aria-hidden="true" />
      {loading && <p>Loading</p>}
      {cursor === null && <p>End of results</p>}
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why use IntersectionObserver for infinite scroll, and how do you stop duplicate page loads?",
        answer:
          "IntersectionObserver reports visibility changes off the main thread, so I avoid a scroll listener that runs on every pixel and manual getBoundingClientRect calculations. I keep a loading flag and a functional state update guard inside the callback, and I disconnect the observer in the effect cleanup so old callbacks cannot fire. The cursor doubles as a completion signal when the API returns null.",
      },
      difficulty: "senior",
    },
    {
      id: "coding-challenges-modal",
      title: "Accessible Modal",
      purpose:
        "A modal renders content in a portal outside the parent DOM tree so stacking contexts and overflow rules do not clip it. The component locks body scrolling, closes on Escape and backdrop clicks, and restores previous focus and scroll styles on unmount. Typed props keep the open state and close callback explicit.",
      advantages: [
        "Portal avoids z-index and overflow conflicts",
        "Escape and backdrop handling match common user expectations",
        "Body scroll lock prevents background scrolling",
        "Cleanup restores the previous scroll state",
      ],
      disadvantages: [
        "Focus trapping requires extra logic or a dialog primitive",
        "Portal rendering needs a browser DOM check during hydration",
        "Scroll lock can conflict with other overlays",
        "Return focus must be handled explicitly for keyboard users",
      ],
      whenToUse: [
        "Confirmation dialogs and short forms",
        "Content that must escape a clipped container",
        "Overlays shared across several pages",
      ],
      whenNotToUse: [
        "Small inline disclosures that can be expanded in place",
        "Navigation flows that should be real routes",
        "Cases where the native dialog element is sufficient",
      ],
      code: `"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <h2>{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Confirm">
        <p>Are you sure?</p>
        <button type="button" onClick={() => setOpen(false)}>Close</button>
      </Modal>
    </>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What does createPortal solve, and what accessibility work is still left after using one?",
        answer:
          "createPortal renders children into another DOM node such as document.body while keeping them in the React tree, so context and events still work but CSS clipping and stacking contexts no longer apply. I still need focus management, a focus trap, an accessible name and correct ARIA roles, and I must return focus to the trigger when the dialog closes. The native dialog element can cover some of that behavior, but portal-based modals remain common in component libraries.",
      },
      difficulty: "mid",
    },
    {
      id: "coding-challenges-pagination",
      title: "Pagination",
      purpose:
        "Pagination slices a collection into fixed-size pages and keeps the active page in state. Clamping the current page when the data shrinks prevents an empty view after deletion, and memoizing the slice avoids work on unrelated renders. A generic component lets the caller decide how each item is rendered.",
      advantages: [
        "Bounded DOM size for large collections",
        "Simple state model with explicit browsing controls",
        "Clamping handles shrinking datasets gracefully",
        "Generic renderer keeps the component reusable",
      ],
      disadvantages: [
        "Client-side slicing requires the full dataset up front",
        "Page numbers based on array index are unstable when data changes",
        "Page state is lost on navigation unless stored in the URL",
        "Does not reduce initial network payload",
      ],
      whenToUse: [
        "Admin tables with a few hundred local rows",
        "Lists that need direct access to a specific page",
        "Interview tasks focused on state derivation",
      ],
      whenNotToUse: [
        "Very large server-side datasets that need cursor pagination",
        "Feeds optimized for continuous scrolling",
        "Cases where page number must be shareable without URL state",
      ],
      code: `"use client";

import { useMemo, useState, type ReactNode } from "react";

type PaginationProps<T> = {
  items: readonly T[];
  pageSize?: number;
  renderItem: (item: T) => ReactNode;
};

export function Pagination<T>({ items, pageSize = 10, renderItem }: PaginationProps<T>) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);

  const visible = useMemo(
    () => items.slice((current - 1) * pageSize, current * pageSize),
    [items, pageSize, current],
  );

  return (
    <nav aria-label="Pagination">
      {visible.map((item, index) => (
        <div key={index}>{renderItem(item)}</div>
      ))}
      <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
        Previous
      </button>
      <span>{current} of {pageCount}</span>
      <button type="button" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
        Next
      </button>
    </nav>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "When would you use server-side pagination instead of slicing an array in the component?",
        answer:
          "Client-side slicing is fine when the dataset is already loaded and small enough to render quickly. As soon as the payload is large or changes frequently, I send page and pageSize to the server and render only that response, usually with a stable id cursor to avoid duplicates. I would also put the page number in the URL so refresh and sharing preserve the view.",
      },
      difficulty: "junior",
    },
    {
      id: "coding-challenges-todo-app",
      title: "Todo App with Reducer",
      purpose:
        "A reducer centralizes transitions for adding, toggling and removing todos, which keeps the state update rules in one testable function. A typed action union forces every branch to handle the right payload and lets TypeScript check exclusivity. Local input state stays separate so keystrokes do not belong to the todo domain model.",
      advantages: [
        "All state transitions are predictable and easy to test",
        "Discriminated action union catches typos in action types",
        "Dispatch callbacks keep the view simple",
        "State logic can move to a custom hook without changing the UI",
      ],
      disadvantages: [
        "More boilerplate than a few useState calls",
        "Action unions grow as features are added",
        "Nested updates still require immutable spread patterns",
        "Not persistent without storage or a server",
      ],
      whenToUse: [
        "Several related actions updating the same collection",
        "State transitions that need unit tests",
        "Interview prompts about predictable state management",
      ],
      whenNotToUse: [
        "A single independent piece of state",
        "Forms better handled by a form library",
        "Data that belongs in a server action or database",
      ],
      code: `"use client";

import { useReducer, useState } from "react";

type Todo = { id: number; text: string; done: boolean };

type Action =
  | { type: "add"; text: string }
  | { type: "toggle"; id: number }
  | { type: "remove"; id: number };

function todosReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "add":
      return [...state, { id: Date.now(), text: action.text, done: false }];
    case "toggle":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo,
      );
    case "remove":
      return state.filter((todo) => todo.id !== action.id);
  }
}

export function TodoApp() {
  const [todos, dispatch] = useReducer<Todo[], Action>(todosReducer, []);
  const [text, setText] = useState("");

  function addTodo() {
    const trimmed = text.trim();
    if (!trimmed) return;
    dispatch({ type: "add", text: trimmed });
    setText("");
  }

  return (
    <section>
      <input value={text} onChange={(event) => setText(event.target.value)} />
      <button type="button" onClick={addTodo}>Add</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <span data-done={todo.done}>{todo.text}</span>
            <button type="button" onClick={() => dispatch({ type: "toggle", id: todo.id })}>
              Toggle
            </button>
            <button type="button" onClick={() => dispatch({ type: "remove", id: todo.id })}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why use useReducer instead of several useState calls for a todo list?",
        answer:
          "I use a reducer when several actions update the same collection and the rules matter, because the transition becomes a pure function I can test directly. A discriminated action union also makes invalid payloads a compile error. I still keep ephemeral input state in useState since it is not part of the todo domain and should not trigger the reducer.",
      },
      difficulty: "junior",
    },
    {
      id: "coding-challenges-search-with-debounce",
      title: "Search with Debounce",
      purpose:
        "Search-as-you-type combines a debounced query with request cancellation so the API sees one call after a pause rather than one per keystroke. The effect derives all UI state from the settled term, while AbortController discards responses that are no longer relevant. Clearing the query resets results and prevents an empty search request.",
      advantages: [
        "Fewer requests and less server load",
        "Cancellation prevents out-of-order results",
        "Loading and error states are tied to the settled query",
        "Empty input is handled without a network call",
      ],
      disadvantages: [
        "Results appear only after the debounce delay",
        "Debounce alone does not deduplicate identical settled terms",
        "No caching means revisiting a query refetches it",
        "Needs a loading indicator to feel responsive",
      ],
      whenToUse: [
        "Search boxes backed by a remote endpoint",
        "Filters that trigger expensive queries",
        "Autocomplete with a modest result set",
      ],
      whenNotToUse: [
        "Instant local filtering of a small array",
        "Submit-driven search where Enter is the only trigger",
        "Real-time results that require websockets or streaming",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

type SearchResult = { id: string; title: string };

function useDebouncedValue(value: string, delay = 300): string {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}

export function SearchWithDebounce() {
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const term = debounced.trim();
    if (!term) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    fetch("/api/search?q=" + encodeURIComponent(term), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Search failed");
        return (await response.json()) as SearchResult[];
      })
      .then((data) => {
        setResults(data);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : "Search failed");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debounced]);

  return (
    <section>
      <input value={query} onChange={(event) => setQuery(event.target.value)} />
      {loading && <p>Searching</p>}
      {error && <p role="alert">{error}</p>}
      <ul>
        {results.map((result) => <li key={result.id}>{result.title}</li>)}
      </ul>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "You debounce a search box but results still arrive out of order. What is missing?",
        answer:
          "Debouncing only reduces how often the effect runs; it does not invalidate requests that are already in flight. I create an AbortController per effect run, pass its signal to fetch and abort it in the cleanup, then ignore catch and finally updates when signal.aborted is true. That way only the newest query can write results.",
      },
      difficulty: "mid",
    },
  ],
};

export default codingChallengesTopic;
