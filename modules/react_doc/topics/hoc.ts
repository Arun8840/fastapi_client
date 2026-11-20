import type { DocTopic } from "../types";

const hocTopic: DocTopic = {
  id: "hoc-composition-patterns",
  title: "Component Composition Patterns",
  category: "React",
  summary:
    "Higher-order components, render props, compound components, and the container/presentational split compared for reuse, testability, and React 19 compatibility.",
  items: [
    {
      id: "hoc-higher-order-components",
      title: "Higher-Order Components",
      purpose:
        "A higher-order component is a function that accepts a component and returns a new component with added behavior. It was the classic way to reuse cross-cutting concerns such as authorization, logging, or data injection before hooks existed. React 19 treats ref as a normal prop, so a HOC no longer needs forwardRef merely to pass refs through.",
      advantages: [
        "Reuses behavior across many components without editing their internals.",
        "Can inject props, guard rendering, or wrap a subtree with providers.",
        "Composes with other HOCs to layer independent concerns.",
      ],
      disadvantages: [
        "Adds wrapper layers that clutter the DevTools tree and error stacks.",
        "Prop collisions and ref forwarding were historically fragile.",
        "Hooks replace many HOC use cases with less indirection.",
        "Static members and displayName require explicit hoisting.",
      ],
      whenToUse: [
        "Applying the same concern to third-party components you cannot edit.",
        "Wrapping routes with access checks, error boundaries, or feature flags.",
        "Maintaining a legacy codebase already built around HOCs.",
      ],
      whenNotToUse: [
        "When a custom hook can express the reusable logic directly.",
        "For behavior needed by only one component.",
        "When precise control over render order matters more than reuse.",
      ],
      code: `import type { ComponentType } from "react";

type WithAuthProps = { isAuthenticated: boolean };

export function withAuth<P extends object>(Component: ComponentType<P & WithAuthProps>) {
  function Authenticated(props: P & WithAuthProps) {
    if (!props.isAuthenticated) {
      return <p>Please sign in.</p>;
    }
    return <Component {...props} />;
  }

  Authenticated.displayName = "withAuth(" + (Component.displayName || Component.name || "Component") + ")";
  return Authenticated;
}

type PanelProps = { title: string } & WithAuthProps;

function Panel({ title }: PanelProps) {
  return <h2>{title}</h2>;
}

export const ProtectedPanel = withAuth(Panel);`,
      language: "tsx",
      interviewQ: {
        question:
          "How would you write a HOC in React 19, and why are they less common now?",
        answer:
          "Write a function that takes a component and returns a component that renders it with extra props or an early return, and set a displayName for debugging. React 19 passes ref as an ordinary prop, so spreading props is usually enough instead of forwardRef. Most cross-cutting logic is now a custom hook or context, so HOCs are mainly useful when you need to wrap the rendered tree itself.",
      },
      difficulty: "senior",
    },
    {
      id: "hoc-render-props",
      title: "Render Props",
      purpose:
        "A render prop is a function-valued prop that lets a component delegate part of its output to the caller, often passing state or behavior as arguments. It inverted control before hooks and still fits when one component owns data but the parent owns presentation. React 19 supports the same idea through function children or context.",
      advantages: [
        "Gives callers complete control over markup while the provider owns logic.",
        "Avoids the prop injection and naming collisions common with HOCs.",
        "Different consumers can render different UIs from the same state source.",
      ],
      disadvantages: [
        "Deep nesting produces a callback pyramid that is hard to scan.",
        "Inline render functions get new identities on every render.",
        "Sharing state across siblings usually still needs context or a store.",
        "Less familiar to developers who learned React after hooks.",
      ],
      whenToUse: [
        "When a reusable component must expose its state for custom rendering.",
        "Building headless primitives such as toggles or pointer trackers.",
        "Working in a codebase that already relies on render props.",
      ],
      whenNotToUse: [
        "When a compound component with context would read more clearly.",
        "When the parent needs data but not rendering control.",
        "When a custom hook can simply return the state.",
      ],
      code: `"use client";

import { useState, type ReactNode } from "react";

type ToggleRender = (open: boolean, toggle: () => void) => ReactNode;

export function Toggle({ children }: { children: ToggleRender }) {
  const [open, setOpen] = useState(false);
  return <>{children(open, () => setOpen((current) => !current))}</>;
}

export function Usage() {
  return (
    <Toggle>
      {(open, toggle) => (
        <section>
          <button onClick={toggle} aria-expanded={open}>Details</button>
          {open && <p>Content supplied by a render prop.</p>}
        </section>
      )}
    </Toggle>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What problem does the render prop pattern solve, and what replaced it?",
        answer:
          "A render prop lets one component own state or subscriptions while the caller decides what to render, avoiding HOC prop injection and naming collisions. Custom hooks replaced most state-sharing uses because they can hand data to any component without extra wrappers. Render props remain useful for headless UI primitives where the consumer must control markup.",
      },
      difficulty: "mid",
    },
    {
      id: "hoc-compound-components",
      title: "Compound Components",
      purpose:
        "Compound components are related components designed to work under a shared parent, such as Tabs with a list and panels. They communicate through context or cloned children so consumers can arrange markup freely. React 19 shorter context syntax keeps the context-based implementation concise.",
      advantages: [
        "Flexible composition without threading props into every subcomponent.",
        "Provides a cohesive mini API for complex widgets.",
        "Keyboard and ARIA coordination can live in the parent.",
        "Each subcomponent keeps a small public prop surface.",
      ],
      disadvantages: [
        "Context coupling is implicit rather than visible in props.",
        "A subcomponent rendered outside its provider needs a clear runtime error.",
        "More exports and files to document and maintain.",
        "Context changes re-render every consuming subcomponent.",
      ],
      whenToUse: [
        "Tabs, accordions, menus, dialogs, and other multi-part widgets.",
        "When consumers need to insert or reorder markup between parts.",
        "When building a reusable design-system primitive.",
      ],
      whenNotToUse: [
        "For a single element with a straightforward prop API.",
        "When explicit data flow matters more than flexible composition.",
        "When only one child consumes the state; use props or a render prop.",
      ],
      code: `"use client";

import { createContext, use, useId, useMemo, useState, type ReactNode } from "react";

type TabsValue = { active: string; select: (id: string) => void; baseId: string };
const TabsContext = createContext<TabsValue | null>(null);

function useTabs() {
  const value = use(TabsContext);
  if (!value) throw new Error("Tab parts must be rendered inside Tabs");
  return value;
}

export function Tabs({ children }: { children: ReactNode }) {
  const [active, setActive] = useState("one");
  const baseId = useId();
  const value = useMemo(() => ({ active, select: setActive, baseId }), [active, baseId]);
  return <TabsContext value={value}>{children}</TabsContext>;
}

export function TabList({ children }: { children: ReactNode }) {
  return <div role="tablist">{children}</div>;
}

export function Tab({ id, children }: { id: string; children: ReactNode }) {
  const { active, select, baseId } = useTabs();
  return (
    <button id={baseId + id} role="tab" aria-selected={active === id} onClick={() => select(id)}>
      {children}
    </button>
  );
}

export function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  const { active, baseId } = useTabs();
  if (active !== id) return null;
  return <div role="tabpanel" aria-labelledby={baseId + id}>{children}</div>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How do compound components share state, and what are the trade-offs?",
        answer:
          "A parent owns the state and publishes it through context, while each subcomponent reads that context; React 19 lets you render the context directly with a value prop. This avoids passing props to every part and lets consumers reorder markup, but it creates implicit coupling and re-renders all consumers when the value changes. Memoize the value and throw a clear error when a subcomponent is used outside its provider.",
      },
      difficulty: "senior",
    },
    {
      id: "hoc-container-presentational",
      title: "Container and Presentational Split",
      purpose:
        "The container/presentational split separates components that fetch data and manage behavior from components that only render UI from props. Containers own side effects and state, while presentational components stay pure and easy to test or reuse. With React Server Components, a server component often acts as the data-fetching container and client components handle interaction.",
      advantages: [
        "Presentational components are pure, predictable, and simple to unit test.",
        "Design systems can reuse UI without knowing the data source.",
        "Changes to fetching or caching stay isolated from markup.",
        "Maps naturally onto server data loading with client interactivity.",
      ],
      disadvantages: [
        "Adds layers and prop plumbing for simple screens.",
        "Custom hooks blur the boundary, so the split can become ceremonial.",
        "Over-splitting can make data flow harder to follow.",
        "Containers can become dumping grounds for unrelated logic.",
      ],
      whenToUse: [
        "Reusing the same UI with multiple data sources or feature flags.",
        "Design-system work where visual components must stay source agnostic.",
        "Server-rendered pages that pass data into interactive client islands.",
      ],
      whenNotToUse: [
        "For small components with no data needs or side effects.",
        "When a custom hook already separates data access from UI cleanly.",
        "When strict layering slows iteration more than it helps.",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

type User = { id: number; name: string };

function UserList({ users, onSelect }: { users: User[]; onSelect: (id: number) => void }) {
  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          <button onClick={() => onSelect(user.id)}>{user.name}</button>
        </li>
      ))}
    </ul>
  );
}

export function UserListContainer() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/users")
      .then((response) => response.json() as Promise<User[]>)
      .then((data) => {
        if (active) setUsers(data);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <UserList users={users} onSelect={setSelectedId} />
      <p>Selected: {selectedId ?? "none"}</p>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Is the container/presentational pattern still relevant with hooks and server components?",
        answer:
          "The separation of concerns is still useful, but the old class-based container layer is often replaced by a custom hook or a server component that fetches data. Presentational components remain valuable because they are pure and reusable across data sources. Apply the split where it reduces coupling, not as a rule for every component.",
      },
      difficulty: "senior",
    },
  ],
};

export default hocTopic;
