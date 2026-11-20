import type { DocTopic } from "../types";

const typescriptTopic: DocTopic = {
  id: "typescript-interview-extras",
  title: "TypeScript Interview Extras",
  category: "Interview Extras",
  summary:
    "Interview-focused TypeScript patterns for React 19 and the Next.js 16 App Router, from precise props to generated route types.",
  items: [
    {
      id: "typescript-typing-props",
      title: "Typing Component Props",
      purpose:
        "Describing props precisely lets TypeScript catch missing or malformed data at the call site instead of at runtime. React 19 treats ref as an ordinary prop for function components, and discriminated unions model mutually exclusive UI states better than optional flags. Strong prop types also make components self-documenting during interviews.",
      advantages: [
        "Catches invalid prop combinations before the component renders",
        "ComponentProps extracts native element props without duplicating DOM attributes",
        "Discriminated unions make state-dependent props impossible to mix up",
        "Ref is a normal prop in React 19, so forwardRef is rarely needed",
      ],
      disadvantages: [
        "Overly precise unions can make call sites verbose",
        "ComponentProps on custom components can leak implementation details",
        "ReactNode accepts anything renderable, which weakens structural guarantees",
        "Complex prop types slow editor feedback in very large projects",
      ],
      whenToUse: [
        "Shared components with many consumers",
        "Props whose shape changes based on a variant or status field",
        "Wrapping native elements while preserving their attributes",
      ],
      whenNotToUse: [
        "Throwaway components used exactly once",
        "Props that are genuinely validated from untrusted runtime data only",
        "Cases where a runtime schema is the real source of truth",
      ],
      code: `import type { ComponentProps, ReactNode } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "ghost";
  icon?: ReactNode;
};

type NoticeProps =
  | { kind: "info"; message: string }
  | { kind: "error"; message: string; code: number };

export function Button({ variant = "primary", icon, children, ...rest }: ButtonProps) {
  return (
    <button {...rest} data-variant={variant}>
      {icon}
      {children}
    </button>
  );
}

export function Notice(props: NoticeProps) {
  if (props.kind === "error") {
    return <p data-code={props.code}>{props.message}</p>;
  }
  return <p>{props.message}</p>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How would you type a button component that must support every native button attribute plus a custom variant?",
        answer:
          'I would intersect ComponentProps<"button"> with my own props, which keeps type, disabled, onClick and ref available because React 19 passes ref as a regular prop. I avoid defining HTML attributes by hand because they drift from the DOM lib types. If two variants need different props, I switch to a discriminated union instead of optional fields.',
      },
      difficulty: "junior",
    },
    {
      id: "typescript-generics",
      title: "Generic Components and Functions",
      purpose:
        "Generics preserve the relationship between inputs and outputs instead of widening everything to unknown or any. A generic component can accept a list of any item type while keeping the item callback fully typed. In .tsx files the syntax needs care because a bare type parameter list is parsed as JSX.",
      advantages: [
        "Preserves type information across callbacks and return values",
        "One implementation serves many data shapes without casts",
        "Constraints express the minimum shape an item must have",
        "Inference at the call site keeps usage ergonomic",
      ],
      disadvantages: [
        "Type parameters can be inferred as wider types than expected",
        "Constraint errors are harder to read for junior teammates",
        "Arrow functions in .tsx need a trailing comma after the type parameter",
        "Deeply nested generics can hurt compile performance",
      ],
      whenToUse: [
        "Reusable lists, tables, selects and form fields",
        "API helpers that return a caller-specified shape",
        "Callbacks that must return the same type they receive",
      ],
      whenNotToUse: [
        "A component tied to one domain model",
        "When a union of known types is clearer than an open generic",
        "When the generic only exists to silence a compiler error",
      ],
      code: `"use client";

type Option = { id: string; label: string };

type ListProps<T extends { id: string }> = {
  items: readonly T[];
  renderLabel: (item: T) => string;
  onSelect: (item: T) => void;
};

export function List<T extends { id: string }>({ items, renderLabel, onSelect }: ListProps<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item)}>
            {renderLabel(item)}
          </button>
        </li>
      ))}
    </ul>
  );
}

const options: Option[] = [{ id: "1", label: "One" }, { id: "2", label: "Two" }];

export function Example() {
  return (
    <List
      items={options}
      renderLabel={(option) => option.label}
      onSelect={(option) => console.log(option.id)}
    />
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does a generic arrow function component in a .tsx file need <T,> instead of <T>?",
        answer:
          "Without the trailing comma the JSX parser reads <T> as the start of a JSX element, so the file fails to parse. A function declaration avoids the ambiguity, which is why I often use one for generic components. The constraint extends { id: string } still gives me a safe key and lets TypeScript infer the concrete item type from items.",
      },
      difficulty: "mid",
    },
    {
      id: "typescript-utility-types",
      title: "Utility Types and Type Transformations",
      purpose:
        "Utility types derive new types from existing ones so a project has a single source of truth for its domain models. Pick, Omit and Partial reshape objects, while Awaited and ReturnType recover types from async functions. The satisfies operator checks a value against a type without widening it, which preserves literal information.",
      advantages: [
        "Removes duplicated interface definitions",
        "Keeps derived types in sync when the base type changes",
        "satisfies preserves precise literals while still checking shape",
        "Awaited and ReturnType avoid hand-written API response types",
      ],
      disadvantages: [
        "Chained utilities can become unreadable",
        "Mapped results may lose discriminants if used carelessly",
        "Excessive inference hides the intent from reviewers",
        "Utility types do not validate untrusted runtime values",
      ],
      whenToUse: [
        "Deriving form drafts, public DTOs and lookup maps from an entity",
        "Typing values returned by existing functions",
        "Checking config objects against a contract without widening",
      ],
      whenNotToUse: [
        "When an explicit small interface communicates intent better",
        "When data comes from an API and needs runtime validation",
        "When a deeply nested transformation needs a named domain type",
      ],
      code: `type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
  createdAt: string;
};

type PublicUser = Pick<User, "id" | "name" | "role">;
type UserDraft = Partial<Omit<User, "id" | "createdAt">>;
type UserLookup = Record<string, PublicUser>;

declare function fetchUser(id: string): Promise<User>;

type FetchedUser = Awaited<ReturnType<typeof fetchUser>>;

const defaults = { role: "member", name: "New user" } satisfies UserDraft;

function toPublic(user: User): PublicUser {
  return { id: user.id, name: user.name, role: user.role };
}

export function normalize(user: FetchedUser): PublicUser {
  return toPublic(user);
}

export function toLookup(users: readonly User[]): UserLookup {
  return Object.fromEntries(users.map((user) => [user.id, toPublic(user)])) as UserLookup;
}

export const defaultDraft: UserDraft = defaults;`,
      language: "ts",
      interviewQ: {
        question:
          "What is the difference between satisfies and a type annotation such as const x: T = value?",
        answer:
          "An annotation widens the value to T, so literal details can be lost, while satisfies checks the value against T and keeps the most precise inferred type. I use satisfies for config maps and route tables where I want both exhaustiveness and literal keys. I still use annotations when the consumer should only see the abstract type.",
      },
      difficulty: "mid",
    },
    {
      id: "typescript-typing-hooks",
      title: "Typing React Hooks",
      purpose:
        "Most React hooks infer their types, but state, refs and reducers need explicit guidance when they start empty or when actions have distinct payloads. React 19 changed useRef so an argument is always required, and its current value includes null when initialized that way. Typed reducers and memoized callbacks keep event handlers safe without defensive casts.",
      advantages: [
        "Empty initial state gets a useful type instead of never",
        "A typed reducer guarantees every action variant is handled",
        "Ref typing documents which DOM element is expected",
        "Typed memo dependencies make stale-closure bugs easier to spot",
      ],
      disadvantages: [
        "Explicit generics add noise when inference already works",
        "Ref types can be misleading if the element is conditionally mounted",
        "Reducer action unions grow quickly in large features",
        "Overusing useMemo can cost more than the recomputation",
      ],
      whenToUse: [
        "State initialized with an empty array or object",
        "Reducers with several action types and payloads",
        "DOM refs used for focus measurement or observers",
      ],
      whenNotToUse: [
        "Local state with a clear literal initializer",
        "Values that are cheap to recompute on every render",
        "Refs where a controlled state value would be clearer",
      ],
      code: `"use client";

import { useCallback, useMemo, useReducer, useRef, useState } from "react";

type Todo = { id: number; text: string; done: boolean };
type Action =
  | { type: "add"; text: string }
  | { type: "toggle"; id: number };

function todosReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "add":
      return [...state, { id: state.length + 1, text: action.text, done: false }];
    case "toggle":
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo,
      );
  }
}

export function TypedHooksDemo() {
  const [todos, dispatch] = useReducer<Todo[], Action>(todosReducer, []);
  const [query, setQuery] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  const visible = useMemo(
    () => todos.filter((todo) => todo.text.includes(query)),
    [todos, query],
  );
  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  return (
    <section>
      <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} />
      <button type="button" onClick={focusInput}>Focus</button>
      {visible.map((todo) => (
        <button
          key={todo.id}
          type="button"
          onClick={() => dispatch({ type: "toggle", id: todo.id })}
        >
          {todo.text}
        </button>
      ))}
      <button type="button" onClick={() => dispatch({ type: "add", text: "Task " + nextId.current++ })}>
        Add
      </button>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "In React 19, what does useRef<HTMLInputElement>(null) return and why does useRef now require an argument?",
        answer:
          "It returns a RefObject whose current property is HTMLInputElement or null, because the element does not exist until after mount. React 19 removed the overload that allowed useRef with no initial value so a ref always has a defined current shape and the same rules apply in every component. I therefore guard access with optional chaining or an effect that checks the element before using it.",
      },
      difficulty: "mid",
    },
    {
      id: "typescript-nextjs-apis",
      title: "Typing Next.js App Router APIs",
      purpose:
        "Next.js 16 generates PageProps, LayoutProps and RouteContext helpers from the file-system route tree, including async params and searchParams. Metadata is typed with the Metadata export from next, and route handlers receive a typed context alongside the NextRequest. Knowing both the generated helpers and the underlying Promise-based shapes matters when generated types are not available yet.",
      advantages: [
        "Generated route types validate dynamic segments against the URL pattern",
        "Promise-based params match the async rendering model of Next.js 16",
        "Metadata errors are caught at build time",
        "RouteContext keeps dynamic route params typed in handlers",
      ],
      disadvantages: [
        "Generated globals depend on .next/types existing in the editor session",
        "Awaiting params is mandatory and easy to forget",
        "Manual Promise shapes can drift from the actual route pattern",
        "Typed route helpers are less obvious to developers new to App Router",
      ],
      whenToUse: [
        "Dynamic pages and layouts with route parameters",
        "generateMetadata functions that build titles from params",
        "Route handlers that read dynamic segments or search params",
      ],
      whenNotToUse: [
        "Static pages with no params or searchParams",
        "Code shared outside the Next.js app that cannot import next types",
        "Profiles where generated types have not been produced yet",
      ],
      code: `import type { Metadata } from "next";
import type { NextRequest } from "next/server";

type BlogPageProps = PageProps<"/blog/[slug]">;
type BlogLayoutProps = LayoutProps<"/blog/[slug]">;

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles and notes",
};

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default async function BlogPage({ params, searchParams }: BlogPageProps) {
  const { slug } = await params;
  const { q } = await searchParams;
  return <h1>{q ? slug + " matching " + q : slug}</h1>;
}

export async function BlogLayout({ children, params }: BlogLayoutProps) {
  const { slug } = await params;
  return <main data-slug={slug}>{children}</main>;
}

export async function GET(request: NextRequest, context: RouteContext<"/api/posts/[id]">) {
  const { id } = await context.params;
  const query = request.nextUrl.searchParams.get("q");
  return Response.json({ id, query });
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How do you type params and searchParams in a Next.js 16 page, and what happens if you forget to await them?",
        answer:
          "I use the generated PageProps and LayoutProps helpers for the route pattern, or fall back to params: Promise<{ slug: string }> and searchParams: Promise<{ q?: string }>. In Next.js 16 both are promises, so forgetting to await them yields a promise object at runtime and TypeScript will also reject property access. Route handlers use RouteContext for the same dynamic segment, and cookies and headers are async as well.",
      },
      difficulty: "senior",
    },
  ],
};

export default typescriptTopic;
