import type { DocTopic } from "../types";

const fundamentalsTopic: DocTopic = {
  id: "react-fundamentals",
  title: "React Fundamentals",
  category: "React",
  summary:
    "The core mental model interviewers expect you to explain precisely: JSX, the virtual DOM, reconciliation and Fiber, props versus state, controlled versus uncontrolled inputs, keys, and the component lifecycle.",
  items: [
    {
      id: "jsx",
      title: "JSX",
      purpose:
        "JSX is a syntax extension that looks like HTML but compiles to calls that create React elements, which are plain JavaScript objects describing what should be rendered. It lets you mix markup, expressions, and components in one typed tree while still being ordinary JavaScript underneath. With the modern automatic runtime you do not need to import React just to use JSX, though you do import types such as ReactNode when you annotate children. Understanding the transform explains why JSX expressions must be single expressions and why component names must start with a capital letter.",
      advantages: [
        "Readable, declarative markup colocated with the logic that produces it.",
        "Full TypeScript checking of props, attributes, and children.",
        "Compiles to plain objects, so it is composable and can be transformed by tooling.",
        "Component tags are just functions, enabling abstractions that HTML templates cannot express.",
      ],
      disadvantages: [
        "Requires a build step or transform before browsers can execute it.",
        "Looks like HTML but has different rules for attributes, such as className and htmlFor.",
        "Complex JSX expressions can hurt readability if logic is not extracted.",
        "Newcomers often confuse JSX with the DOM itself rather than a description of it.",
      ],
      whenToUse: [
        "Describing the structure of any React component.",
        "Building reusable typed components with explicit prop contracts.",
        "Composing conditional and repeated content inside a render tree.",
        "Sharing UI primitives across a design system.",
      ],
      whenNotToUse: [
        "When generating raw strings for emails or plain-text output.",
        "When a non-JavaScript template language is a hard project requirement.",
        "When the markup is fully static and a plain HTML file is simpler.",
        "When you need direct DOM node manipulation outside React's control.",
      ],
      code: `import type { ReactNode } from "react";

type BadgeProps = {
  label: string;
  tone: "info" | "danger";
  count?: number;
  children?: ReactNode;
};

const tones = {
  info: "#2563eb",
  danger: "#dc2626"
} as const;

export function Badge({ label, tone, count = 0, children }: BadgeProps) {
  const counter = count > 0 && <span aria-label="count">{count}</span>;

  return (
    <span style={{ color: tones[tone], borderColor: tones[tone] }}>
      {label}
      {counter}
      {children && <> - {children}</>}
    </span>
  );
}

export function App() {
  const user = { name: "Ada" };
  return (
    <main>
      <Badge label="Messages" tone="info" count={3}>
        {"For " + user.name}
      </Badge>
    </main>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What does JSX compile to, and why can an expression only produce one value?",
        answer:
          "JSX is syntactic sugar for calls that return React element objects, which are lightweight descriptions of the UI rather than real DOM nodes. The automatic runtime injects the jsx transform, so imports of React are only needed for hooks or types. A component's return position is a single expression, so multiple sibling elements must be wrapped in a fragment or a container; the compiler also treats lowercase tags as host elements and capitalized tags as component references.",
      },
      difficulty: "junior",
    },
    {
      id: "virtual-dom",
      title: "Virtual DOM",
      purpose:
        "The virtual DOM is an in-memory representation of the UI tree: plain objects describing element types, props, and children. React keeps a previous tree and a next tree, compares them, and applies only the necessary changes to the real DOM. The point is not that React is inherently faster than direct DOM access, but that it makes updates predictable and batches them so developers do not hand-write every mutation. The example shows the shape of a virtual node and a minimal diff that produces patches by index and path.",
      advantages: [
        "Declarative updates remove manual DOM querying and imperative mutation code.",
        "Batching and diffing avoid many redundant layout and paint operations.",
        "The element tree is plain data, which enables testing, tooling, and alternative renderers.",
        "Cross-platform rendering becomes possible because the target DOM is an implementation detail.",
      ],
      disadvantages: [
        "Creating and comparing trees costs CPU and memory on every state change.",
        "A large tree can still be expensive if components are not structured or memoized well.",
        "It is a mental model rather than a literal guarantee of optimal DOM updates.",
        "Developers can become detached from real browser performance costs such as layout thrashing.",
      ],
      whenToUse: [
        "When reasoning about why a state change triggers specific DOM updates.",
        "When building or debugging a renderer or a custom component abstraction.",
        "When explaining React's performance model in an interview.",
        "When profiling re-renders and deciding where to split or memoize components.",
      ],
      whenNotToUse: [
        "When a single DOM node must be animated at 60fps outside React's render cycle.",
        "When integrating a third-party library that owns its own DOM subtree.",
        "When the application is entirely static and never re-renders.",
        "When estimating performance from virtual DOM concepts alone instead of measuring.",
      ],
      code: `type VNode = {
  type: string;
  props: Record<string, string>;
  children: (VNode | string)[];
};

type Patch =
  | { kind: "replace"; path: number[]; node: VNode | string }
  | { kind: "text"; path: number[]; value: string }
  | { kind: "prop"; path: number[]; name: string; value: string | null };

export function createVNode(
  type: string,
  props: Record<string, string>,
  children: (VNode | string)[]
): VNode {
  return { type, props, children };
}

export function diff(
  before: VNode | string,
  after: VNode | string,
  path: number[] = []
): Patch[] {
  if (typeof before === "string" || typeof after === "string") {
    return before === after ? [] : [{ kind: "text", path, value: String(after) }];
  }

  if (before.type !== after.type) {
    return [{ kind: "replace", path, node: after }];
  }

  const patches: Patch[] = [];

  for (const name of Object.keys(after.props)) {
    if (before.props[name] !== after.props[name]) {
      patches.push({ kind: "prop", path, name, value: after.props[name] });
    }
  }
  for (const name of Object.keys(before.props)) {
    if (!(name in after.props)) {
      patches.push({ kind: "prop", path, name, value: null });
    }
  }

  const length = Math.max(before.children.length, after.children.length);
  for (let index = 0; index < length; index += 1) {
    const left = before.children[index];
    const right = after.children[index];

    if (left === undefined) {
      patches.push({ kind: "replace", path: [...path, index], node: right });
    } else if (right === undefined) {
      patches.push({ kind: "replace", path: [...path, index], node: "" });
    } else {
      patches.push(...diff(left, right, [...path, index]));
    }
  }

  return patches;
}`,
      language: "ts",
      interviewQ: {
        question:
          "Is the virtual DOM always faster than direct DOM manipulation?",
        answer:
          "No. Direct DOM manipulation of a few nodes is cheaper than building and diffing two trees, and React itself can be slower for tightly targeted updates. The virtual DOM buys a declarative programming model: you describe the desired tree and React batches work and computes a minimal set of mutations, which is more maintainable at scale. Real performance comes from sound component boundaries, stable keys, selective memoization, and measuring with the profiler rather than assuming the virtual DOM makes rendering free.",
      },
      difficulty: "mid",
    },
    {
      id: "reconciliation-and-fiber",
      title: "Reconciliation and Fiber",
      purpose:
        "Reconciliation is the process of comparing the previous element tree with the next one to decide which host nodes must change. Fiber is React's reimplementation of the reconciler: each unit of work is a fiber node that can be paused, resumed, prioritized, and abandoned, which enables concurrent rendering and transitions. React compares elements by type and key, so a different type tears down the subtree while a stable key preserves it. The example uses useTransition to mark a large list update as non-urgent so typing stays responsive while React renders the heavier tree in the background.",
      advantages: [
        "Type and key comparisons let React reuse DOM nodes and preserve component state.",
        "Fiber splits rendering into interruptible units, so urgent input can preempt background work.",
        "Transitions and Suspense integrate with scheduling for smoother perceived performance.",
        "Abandoned renders can be discarded when newer state arrives, avoiding wasted commits.",
      ],
      disadvantages: [
        "Reconciliation still walks component trees, so poorly structured apps can re-render too much.",
        "Concurrent rendering can render a component more than once, making impure render functions dangerous.",
        "Misusing keys across reordered lists can cause state to attach to the wrong item.",
        "The scheduling model takes time to understand, especially when debugging tearing or stale UI.",
      ],
      whenToUse: [
        "When explaining how React updates the DOM after a state change.",
        "When a large list or expensive filter blocks typing or other urgent input.",
        "When debugging why component state survives or resets after a render.",
        "When deciding where to place keys or split components for performance.",
      ],
      whenNotToUse: [
        "When the bottleneck is network latency rather than rendering work.",
        "When a single cheap component re-renders and no scheduling is needed.",
        "As a substitute for correct data structures and efficient filtering algorithms.",
        "When you need synchronous DOM reads, which require effects or layout effects instead.",
      ],
      code: `"use client";

import { useMemo, useState, useTransition } from "react";

type Product = { id: string; name: string; tags: string[] };

const products: Product[] = [
  { id: "1", name: "Keyboard", tags: ["input", "desk"] },
  { id: "2", name: "Monitor", tags: ["display", "desk"] },
  { id: "3", name: "Webcam", tags: ["video", "remote"] }
];

export function ProductSearch() {
  const [query, setQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  const matches = useMemo(() => {
    const needle = committedQuery.trim().toLowerCase();
    return products.filter((product) =>
      !needle || product.name.toLowerCase().includes(needle) || product.tags.some((tag) => tag.includes(needle))
    );
  }, [committedQuery]);

  function handleChange(value: string) {
    setQuery(value);
    startTransition(() => setCommittedQuery(value));
  }

  return (
    <section aria-busy={isPending}>
      <input
        type="search"
        value={query}
        placeholder="Search products"
        onChange={(event) => handleChange(event.target.value)}
      />
      <p>{matches.length + " results"}</p>
      <ul>
        {matches.map((product) => <li key={product.id}>{product.name}</li>)}
      </ul>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How does Fiber improve reconciliation compared with the old stack reconciler?",
        answer:
          "The old reconciler walked the tree recursively in one uninterrupted pass, so a large update could block the main thread. Fiber represents work as a linked tree of nodes that can be processed in small chunks, checked between units, and prioritized, which makes concurrent rendering possible. React can therefore start rendering a transition, pause it when an urgent input arrives, and either resume or throw the partial work away. Reconciliation itself still compares type and key to decide reuse, but the scheduling around it is what makes interrupted and resumable updates possible.",
      },
      difficulty: "senior",
    },
    {
      id: "props-vs-state",
      title: "Props vs State",
      purpose:
        "Props are inputs passed from a parent to a child and are immutable from the child's perspective; state is data a component owns and can update through a setter, which schedules a re-render. The distinction drives component design: keep state as low as possible, lift it up when several components need the same value, and pass callbacks down for child-to-parent communication. In the App Router a Server Component can own data and pass serializable props to a client component that holds interactive state.",
      advantages: [
        "Immutable props make data flow one-directional and easier to trace.",
        "Local state keeps UI details encapsulated instead of polluting a global store.",
        "Typing props gives compile-time contracts at every component boundary.",
        "Lifting shared state to the nearest common parent avoids duplicated sources of truth.",
      ],
      disadvantages: [
        "Passing props through many layers creates prop drilling that may need context or composition.",
        "State placed too high re-renders subtrees that did not change.",
        "Derived values stored in state can go stale when props change.",
        "Callbacks passed as props can cause unnecessary re-renders if identities are unstable.",
      ],
      whenToUse: [
        "Props for configuration, data, and callbacks coming from a parent.",
        "State for values that change because of user interaction or local timers.",
        "Lifted state when siblings must stay in sync.",
        "Server-fetched data passed down as props to interactive client components.",
      ],
      whenNotToUse: [
        "Do not copy a prop into state unless you intentionally want an initial value that diverges.",
        "Do not store values derivable from props and state in a separate state variable.",
        "Do not use props for data that only one child owns and mutates.",
        "Do not put non-serializable values into props that cross a server to client boundary.",
      ],
      code: `"use client";

import { useState } from "react";

type Product = { id: string; name: string; price: number };

function PriceRow({ product, onAdd }: { product: Product; onAdd: (id: string) => void }) {
  return (
    <li>
      <span>{product.name}</span>
      <span>{"$" + product.price.toFixed(2)}</span>
      <button type="button" onClick={() => onAdd(product.id)}>Add</button>
    </li>
  );
}

export function Cart({ products }: { products: Product[] }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  function add(id: string) {
    setQuantities((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  }

  const total = products.reduce(
    (sum, product) => sum + (quantities[product.id] ?? 0) * product.price,
    0
  );

  return (
    <section>
      <ul>
        {products.map((product) => (
          <PriceRow key={product.id} product={product} onAdd={add} />
        ))}
      </ul>
      <output>{"Total: $" + total.toFixed(2)}</output>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "When should a value be state rather than a prop or a derived variable?",
        answer:
          "A value belongs in state when a component must remember it across renders and change it through an event or effect, such as an input value or a selected tab. If the value comes from a parent it is a prop, and if it can be calculated from existing props or state it should be derived during render instead of stored separately. Keeping state at the lowest component that needs it and lifting only genuinely shared state reduces re-renders and prevents multiple sources of truth drifting apart.",
      },
      difficulty: "junior",
    },
    {
      id: "controlled-vs-uncontrolled-components",
      title: "Controlled vs Uncontrolled Components",
      purpose:
        "A controlled input reads its value from React state and updates it through onChange, making React the single source of truth. An uncontrolled input keeps its own value in the DOM and is read with a ref or through FormData on submit, usually with defaultValue for an initial value. Controlled inputs give you instant validation and dependent UI, while uncontrolled inputs minimize re-renders and integrate naturally with native form behavior. React 19 Actions and FormData make the uncontrolled path more ergonomic for ordinary form submissions.",
      advantages: [
        "Controlled inputs make validation, formatting, and dependent fields straightforward.",
        "Controlled state allows the value to be derived, reset, or shared across components.",
        "Uncontrolled inputs avoid a re-render on every keystroke and keep DOM semantics intact.",
        "FormData and refs work well with native constraint validation and progressive enhancement.",
      ],
      disadvantages: [
        "Controlled inputs require wiring value and onChange for every field and can re-render often.",
        "A controlled input without onChange becomes read-only and triggers warnings.",
        "Uncontrolled inputs make cross-field validation and instant feedback harder.",
        "Refs bypass declarative data flow, so the UI can diverge from application state.",
      ],
      whenToUse: [
        "Controlled inputs for search boxes, multi-step forms, and live validation.",
        "Uncontrolled inputs for simple forms where values are only read on submit.",
        "FormData for collecting many fields without a state variable per input.",
        "Refs when you need focus management or integration with a DOM-based library.",
      ],
      whenNotToUse: [
        "Do not make a field controlled only to read its value once at submit time.",
        "Do not mix defaultValue with a controlled value on the same input.",
        "Do not use a ref when the value must drive other parts of the UI immediately.",
        "Do not store every keystroke in global state when it is only local form state.",
      ],
      code: `"use client";

import { useRef, useState, type FormEvent } from "react";

type Submission = { displayName: string; bio: string; email: string };

export function ProfileForm() {
  const [displayName, setDisplayName] = useState("Ada");
  const [submitted, setSubmitted] = useState<Submission | null>(null);
  const bioRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted({
      displayName,
      bio: bioRef.current?.value ?? "",
      email: String(data.get("email") ?? "")
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Display name
        <input
          name="displayName"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
        />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue="ada@example.com" />
      </label>
      <label>
        Bio
        <textarea name="bio" ref={bioRef} defaultValue="Building interfaces" />
      </label>
      <button type="submit">Save</button>
      {submitted && (
        <pre aria-label="submitted values">{JSON.stringify(submitted, null, 2)}</pre>
      )}
    </form>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How do controlled and uncontrolled inputs differ, and when would you choose each?",
        answer:
          "A controlled input gets its value from state and changes it through onChange, so React is the source of truth and can validate or transform each keystroke. An uncontrolled input stores its value in the DOM, is initialized with defaultValue, and is read on submit through a ref or FormData, which avoids re-renders per keystroke. I use controlled inputs for interactive behavior such as live search or conditional fields, and uncontrolled inputs for conventional forms where values are only needed on submit, especially with React 19 form Actions.",
      },
      difficulty: "mid",
    },
    {
      id: "keys",
      title: "Keys",
      purpose:
        "Keys tell React which item in a list corresponds to which element across renders, so reconciliation can move, reuse, or recreate the right subtree. A key must be stable, unique among siblings, and derived from data identity such as a database id, not from the array index when items can be reordered, inserted, or removed. Using an index makes React associate state with a position instead of an item, which produces wrong checked boxes, stale input values, and subtle animation bugs.",
      advantages: [
        "Stable keys let React preserve local state and DOM nodes when a list is reordered.",
        "Correct identity reduces DOM mutations and avoids unnecessary unmount and remount cycles.",
        "Keys make animation and focus behavior predictable during inserts and removals.",
        "They express the data model directly, which makes list code easier to reason about.",
      ],
      disadvantages: [
        "Keys are not passed as props, so a component cannot read its own key.",
        "Duplicate keys cause React warnings and can corrupt reconciliation.",
        "Random values generated during render break identity on every update.",
        "Index keys appear harmless until items are reordered or filtered, then fail in production.",
      ],
      whenToUse: [
        "For every element produced by map inside a list.",
        "Use a stable domain id from the data as the key.",
        "Use a composite key when no single field is unique among siblings.",
        "Use an index only for lists that never reorder and have no stateful children.",
      ],
      whenNotToUse: [
        "Do not use array indexes for lists with inserts, deletes, or filters.",
        "Do not generate keys with Math.random or a timestamp during render.",
        "Do not reuse keys between different component types at the same position.",
        "Do not expect a key to reach the component as a prop.",
      ],
      code: `"use client";

import { useState } from "react";

type Task = { id: string; label: string };

const initialTasks: Task[] = [
  { id: "task-1", label: "Write spec" },
  { id: "task-2", label: "Review spec" }
];

function TaskRow({ label }: { label: string }) {
  const [checked, setChecked] = useState(false);

  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={() => setChecked((value) => !value)}
        />
        {label}
      </label>
    </li>
  );
}

export function TaskList() {
  const [tasks, setTasks] = useState(initialTasks);

  function prepend() {
    setTasks((current) => [
      { id: crypto.randomUUID(), label: "New task" },
      ...current
    ]);
  }

  return (
    <section>
      <button type="button" onClick={prepend}>Add task</button>
      <ul>
        {tasks.map((task) => <TaskRow key={task.id} label={task.label} />)}
      </ul>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why is using the array index as a key dangerous for a stateful list?",
        answer:
          "Keys are how React matches elements across renders. If you key by index, prepending an item shifts every index, so React reuses the component instance that used to be at position zero for a different task and its local state follows the position instead of the data. With stable domain ids, React moves the existing fiber to the new position and keeps its state attached to the correct item. Random keys are not a fix because they change every render and force the subtree to remount.",
      },
      difficulty: "mid",
    },
    {
      id: "lifecycle",
      title: "Lifecycle",
      purpose:
        "In modern React the lifecycle is expressed with function components and hooks: render derives UI from props and state, effects synchronize with systems outside React after commit, and cleanup restores or releases those resources on unmount or before an effect re-runs. Effects with an empty dependency array run on mount and clean up on unmount, while effects with dependencies re-run when those values change. Class lifecycle names such as componentDidMount and componentWillUnmount map to useEffect, but React 19 code should prefer hooks and treat StrictMode's extra development mount as a requirement for safe cleanup.",
      advantages: [
        "One effect can express setup and teardown, keeping related logic together.",
        "Dependencies make the data an effect relies on explicit and reviewable.",
        "Cleanup functions prevent leaks from subscriptions, timers, and sockets.",
        "StrictMode double-invocation in development exposes effects that are not idempotent.",
      ],
      disadvantages: [
        "Missing dependencies cause stale values, while overly broad ones cause repeated setup.",
        "Effects run after paint, so they are wrong for reads that must happen before the browser paints.",
        "Treating effects as lifecycle callbacks encourages imperative and hard-to-test logic.",
        "Concurrent rendering can mount, unmount, and retry effects, so impure setup can be observed.",
      ],
      whenToUse: [
        "Subscriptions, event listeners, timers, and other external systems.",
        "Synchronizing document title or other browser state with rendered values.",
        "Cleanup of resources when a component unmounts or dependencies change.",
        "Use useLayoutEffect only when a DOM measurement must be applied before paint.",
      ],
      whenNotToUse: [
        "Do not use an effect to derive values that can be computed during render.",
        "Do not use an effect to fetch data that could be read in a Server Component.",
        "Do not add effects solely to respond to a user event; use an event handler.",
        "Do not assume an effect with an empty dependency array can never re-run in development.",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

type Status = "connecting" | "online" | "offline";

export function ConnectionBadge() {
  const [status, setStatus] = useState<Status>("connecting");

  useEffect(() => {
    const socket = new WebSocket("wss://example.com/live");
    const handleOpen = () => setStatus("online");
    const handleClose = () => setStatus("offline");

    socket.addEventListener("open", handleOpen);
    socket.addEventListener("close", handleClose);

    return () => {
      socket.removeEventListener("open", handleOpen);
      socket.removeEventListener("close", handleClose);
      socket.close();
    };
  }, []);

  useEffect(() => {
    document.title = status + " | Live";
  }, [status]);

  return <span data-status={status}>{status}</span>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How does the function component lifecycle map to class lifecycle methods?",
        answer:
          "Render itself replaces much of componentDidUpdate because it derives UI from current props and state. An effect with an empty dependency array approximates componentDidMount plus componentWillUnmount through its cleanup function, while effects with dependencies run when those values change. The important difference is that effects synchronize with external systems after commit rather than acting as generic post-render callbacks, and StrictMode intentionally mounts and cleans up again in development to prove the cleanup is safe. Calculations that do not touch an external system belong in render, not in an effect.",
      },
      difficulty: "mid",
    },
  ],
};

export default fundamentalsTopic;
