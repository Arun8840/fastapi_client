import type { DocTopic } from "../types";

const reactAdvancedTopic: DocTopic = {
  id: "react-advanced-patterns",
  title: "Advanced React Patterns",
  category: "React",
  summary:
    "Error boundaries, portals, refs, concurrent rendering transitions, and the React 19 APIs used in modern interview discussions.",
  items: [
    {
      id: "react-advanced-error-boundaries",
      title: "Error Boundaries",
      purpose:
        "Catch render, lifecycle, and constructor errors in descendant components and show a recovery UI instead of unmounting the whole tree.",
      advantages: [
        "Keep a failure localized so the rest of the application keeps working",
        "Provide a reset path through derived state and a retry button",
        "Can report component stacks through componentDidCatch",
        "Work for errors thrown anywhere below them in the React tree",
      ],
      disadvantages: [
        "React 19 still has no hook or function-component equivalent for catching render errors",
        "Do not catch errors in event handlers, async callbacks, or the boundary itself",
        "Do not catch errors during server rendering",
        "A reset that leaves the underlying bug in place immediately throws again",
      ],
      whenToUse: [
        "Wrapping independent widgets, routes, or third-party components",
        "Displaying a fallback with a retry action for failed renders",
        "Reporting render failures to an error tracking service",
      ],
      whenNotToUse: [
        "Handling failed network requests or event-handler exceptions",
        "As a substitute for validating props and data",
        "Wrapping every single element, which produces noisy fallbacks",
      ],
      code: `"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
};

type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Render error", error, info.componentStack);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error) {
      if (this.props.fallback) return this.props.fallback(error, this.reset);
      return (
        <div role="alert">
          <p>Something went wrong: {error.message}</p>
          <button onClick={this.reset}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Bomb(): never {
  throw new Error("Boom");
}

export default function ErrorBoundaryDemo() {
  return (
    <ErrorBoundary>
      <Bomb />
    </ErrorBoundary>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why are error boundaries still class components in React 19, and what can they not catch?",
        answer:
          "No hook can act as an error boundary, so React 19 still requires a class component with static getDerivedStateFromError to render a fallback and optionally componentDidCatch to report the error. They catch errors thrown while rendering, in lifecycle methods, and in constructors of descendants. They do not catch errors in event handlers, asynchronous code, server rendering, or errors thrown inside the boundary component itself; use try/catch or promise rejection handling for those cases.",
      },
      difficulty: "senior",
    },
    {
      id: "react-advanced-portals",
      title: "Portals",
      purpose:
        "Render children into a DOM node outside the parent component's DOM hierarchy while keeping them in the same React tree.",
      advantages: [
        "Escapes overflow, clipping, and z-index stacking contexts of parent elements",
        "Keeps React context, props, and event bubbling from the parent tree",
        "Ideal for modals, tooltips, popovers, and toasts",
        "Allows a reusable overlay component to own its DOM target",
      ],
      disadvantages: [
        "Requires a guard against server rendering because document is unavailable",
        "Needs explicit focus trapping, Escape handling, and aria attributes",
        "CSS inheritance from the parent DOM position is lost",
        "Cleanup is your responsibility if the target node is removed",
      ],
      whenToUse: [
        "Modal dialogs that must cover the entire viewport",
        "Tooltips or menus inside containers with overflow hidden",
        "Global notification layers rendered from nested components",
      ],
      whenNotToUse: [
        "Ordinary layout that belongs in the normal DOM flow",
        "Cases where you need CSS inheritance from the parent element",
        "Simple inline feedback that no stacking context blocks",
      ],
      code: `"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ open, onClose, children }: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div role="dialog" aria-modal="true">
      <button onClick={onClose}>Close</button>
      {children}
    </div>,
    document.body
  );
}

export default function PortalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <section style={{ overflow: "hidden" }}>
      <button onClick={() => setOpen(true)}>Open dialog</button>
      <Modal open={open} onClose={() => setOpen(false)}>
        <p>Portaled content lives under document.body.</p>
      </Modal>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Does a portal escape the React component tree, and why use one for a modal?",
        answer:
          "No. createPortal only changes where React inserts DOM nodes; the portal remains a child in the React tree, so context, props, and event bubbling behave normally. A modal rendered inline may be clipped by an ancestor with overflow hidden or trapped under a stacking context. Portaling to document.body avoids that, but you must handle the SSR mount guard, focus management, Escape key, and aria roles yourself.",
      },
      difficulty: "mid",
    },
    {
      id: "react-advanced-forward-ref",
      title: "forwardRef and ref as a Prop",
      purpose:
        "Expose a DOM node or imperative handle from a component, using forwardRef for React 18 compatibility and the React 19 ref prop for new code.",
      advantages: [
        "Lets parents focus, measure, or scroll an element owned by a child",
        "React 19 allows ref in the props of a function component, removing boilerplate",
        "useImperativeHandle can expose a small API instead of the whole DOM node",
        "forwardRef keeps libraries compatible with React 18 consumers",
      ],
      disadvantages: [
        "forwardRef adds wrapper components and indirection in older React code",
        "Refs encourage imperative thinking and can bypass declarative patterns",
        "Exposing a raw DOM node couples the parent to the child's markup",
        "Mixing ref forwarding with other generic props needs careful typing",
      ],
      whenToUse: [
        "Managing focus in custom inputs, dialogs, or menus",
        "Measuring an element for animation or virtualization",
        "Writing a component library that must support React 18 and 19",
      ],
      whenNotToUse: [
        "When state and props can express the behavior declaratively",
        "For routine data flow between parent and child",
        "When you only need to read a value on submit and can use FormData",
      ],
      code: `"use client";

import {
  forwardRef,
  useRef,
  type ComponentPropsWithRef,
  type Ref,
} from "react";

type InputProps = Omit<ComponentPropsWithRef<"input">, "ref"> & {
  label: string;
};

type ModernInputProps = InputProps & { ref?: Ref<HTMLInputElement> };

export const LegacyInput = forwardRef<HTMLInputElement, InputProps>(
  function LegacyInput({ label, ...rest }, ref) {
    return (
      <label>
        {label}
        <input {...rest} ref={ref} />
      </label>
    );
  }
);

export function ModernInput({ label, ref, ...rest }: ModernInputProps) {
  return (
    <label>
      {label}
      <input {...rest} ref={ref} />
    </label>
  );
}

export default function RefDemo() {
  const legacyRef = useRef<HTMLInputElement>(null);
  const modernRef = useRef<HTMLInputElement>(null);

  return (
    <form>
      <LegacyInput label="Legacy" ref={legacyRef} />
      <ModernInput label="Modern" ref={modernRef} />
      <button type="button" onClick={() => modernRef.current?.focus()}>
        Focus modern
      </button>
    </form>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question: "Is forwardRef still necessary in React 19?",
        answer:
          "No. In React 19 ref is a normal prop for function components, so you can declare it in props and pass it straight to the element that needs it. forwardRef still exists and is required when supporting React 18 or when maintaining older component libraries. For both versions, prefer useImperativeHandle when you want to expose a limited method-based handle rather than the entire DOM node, and avoid refs when declarative state will do.",
      },
      difficulty: "senior",
    },
    {
      id: "react-advanced-concurrent-rendering",
      title: "Concurrent Rendering, useTransition, and useDeferredValue",
      purpose:
        "Keep urgent input responsive by marking expensive updates as interruptible with transitions and deferred values.",
      advantages: [
        "React can pause, resume, or discard low-priority renders instead of blocking input",
        "useTransition exposes isPending for inline progress feedback",
        "useDeferredValue creates a lagging copy for expensive derived rendering",
        "Improves perceived responsiveness without changing final results",
      ],
      disadvantages: [
        "Does not make the underlying computation faster, only better scheduled",
        "Updates may render more than once, so side effects in render are unsafe",
        "Stale values are visible temporarily and need clear loading affordances",
        "Suspending inside a transition can reveal old content unexpectedly",
      ],
      whenToUse: [
        "Filtering or sorting large lists as the user types",
        "Switching tabs or views with heavy render cost",
        "Keeping a text input responsive while results catch up",
      ],
      whenNotToUse: [
        "For cheap renders where the extra scheduling adds no value",
        "When the UI must never show an outdated value",
        "As a replacement for fixing an actually expensive algorithm",
      ],
      code: `"use client";

import { useDeferredValue, useState, useTransition } from "react";

type Props = { items: string[] };

export default function ConcurrentSearch({ items }: Props) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  const results = items.filter((item) =>
    item.toLowerCase().includes(deferredQuery.toLowerCase())
  );

  const selectTab = (next: string) => {
    startTransition(() => setTab(next));
  };

  return (
    <section>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search"
      />
      <nav>
        {["all", "active", "archived"].map((name) => (
          <button key={name} onClick={() => selectTab(name)}>
            {name}
          </button>
        ))}
      </nav>
      <p aria-busy={isPending}>
        {isPending ? "Updating..." : results.length + " results in " + tab}
      </p>
      <ul>
        {results.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What is concurrent rendering, and how do useTransition and useDeferredValue differ?",
        answer:
          "Concurrency lets React interrupt, pause, and restart renders so urgent updates such as keystrokes are not blocked by heavy work. useTransition wraps an update you control in startTransition, marking it low priority and exposing isPending while it waits. useDeferredValue takes a value you receive, such as a search string, and returns a copy that lags behind so expensive consumers render with the older value first. Use a transition when you own the setter, a deferred value when you only own the value; neither speeds up the filter itself.",
      },
      difficulty: "senior",
    },
    {
      id: "react-advanced-react-19-features",
      title: "React 19 Features",
      purpose:
        "Combine use, Actions, useActionState, and useOptimistic to build async forms with optimistic feedback and minimal boilerplate.",
      advantages: [
        "use reads promises and context directly during render and suspends cleanly",
        "Actions can be async functions passed to form action and tracked as pending",
        "useActionState replaces older form-state patterns with state, action, and isPending",
        "useOptimistic renders a temporary result that reverts automatically if the action fails",
        "ref as a prop removes the need for forwardRef in new components",
      ],
      disadvantages: [
        "use cannot be called conditionally or inside try/catch blocks",
        "Promises passed to use must be stable to avoid repeated suspension",
        "Optimistic updates require careful reconciliation after the server responds",
        "These APIs require React 19 and a compatible build setup",
      ],
      whenToUse: [
        "Server-backed forms that need pending and error states",
        "Interfaces where showing the expected result immediately improves feel",
        "Reading a streamed promise from a server component in the client tree",
      ],
      whenNotToUse: [
        "Projects pinned to React 18 or earlier without an upgrade path",
        "Purely local state with no asynchronous work",
        "Mutations where showing unconfirmed data would be misleading",
      ],
      code: `"use client";

import { use, useActionState, useOptimistic, useState } from "react";

type Todo = { id: number; text: string; done: boolean };

async function fetchTodos(): Promise<Todo[]> {
  const response = await fetch("/api/todos");
  if (!response.ok) throw new Error("Failed to load todos");
  return response.json() as Promise<Todo[]>;
}

async function addTodo(text: string): Promise<Todo> {
  const response = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) throw new Error("Failed to add todo");
  return response.json() as Promise<Todo>;
}

type FormState = { error: string | null; count: number };

export default function ReactNineteenTodos({
  todosPromise,
}: {
  todosPromise: Promise<Todo[]>;
}) {
  const initialTodos = use(todosPromise);
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [optimisticTodos, addOptimistic] = useOptimistic(
    todos,
    (current, text: string) => [
      ...current,
      { id: -Date.now(), text, done: false },
    ]
  );

  const [state, formAction, isPending] = useActionState(
    async (previous: FormState, formData: FormData): Promise<FormState> => {
      const text = String(formData.get("text") ?? "").trim();
      if (!text) return { error: "Text is required", count: previous.count };
      addOptimistic(text);
      try {
        const created = await addTodo(text);
        setTodos((current) => [...current, created]);
        return { error: null, count: previous.count + 1 };
      } catch {
        return { error: "Could not save todo", count: previous.count };
      }
    },
    { error: null, count: 0 }
  );

  return (
    <section>
      <h1>Todos ({optimisticTodos.length})</h1>
      <form action={formAction}>
        <input name="text" aria-label="Todo text" />
        <button type="submit" disabled={isPending}>Add</button>
      </form>
      {state.error ? <p role="alert">{state.error}</p> : null}
      <p>Saved this session: {state.count}</p>
      <ul>
        {optimisticTodos.map((todo) => (
          <li key={todo.id}>{todo.text}</li>
        ))}
      </ul>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Name the React 19 APIs you would use for a form with optimistic updates, and explain each one.",
        answer:
          "use reads a promise or context during render and suspends until it resolves, so a promise can be passed down as a prop. Actions are async functions passed to form action or startTransition; React tracks their pending state. useActionState takes an action and initial state and returns the state, a submit function, and isPending, replacing useFormState-era patterns. useOptimistic derives a temporary view from committed state and applies an update immediately, reverting when the action settles. Also note that ref is now a plain prop, so forwardRef is optional for new components.",
      },
      difficulty: "senior",
    },
  ],
};

export default reactAdvancedTopic;
