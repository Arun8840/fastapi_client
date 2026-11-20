import type { DocTopic } from "../types";

const stateManagementTopic: DocTopic = {
  id: "state-management-approaches",
  title: "State Management Approaches",
  category: "React",
  summary:
    "Context API, Redux Toolkit, and Zustand compared for interview questions about prop drilling, re-render scope, server state, and choosing the right state owner.",
  items: [
    {
      id: "state-context-prop-drilling",
      title: "Context API and Prop Drilling",
      purpose:
        "Prop drilling is passing data through intermediate components that never use it. The Context API lets a provider publish a value that any descendant can read with useContext or the React 19 use API. It solves delivery, not performance: every consumer re-renders when the provided value changes identity.",
      advantages: [
        "Built into React with no additional dependency.",
        "Removes intermediate props for theme, authentication, or locale.",
        "React 19 supports rendering the context with a value prop and reading it with use.",
        "Works across server component and client component boundaries.",
      ],
      disadvantages: [
        "No selectors, so all consumers re-render when any part of the value changes.",
        "A new object literal in the provider invalidates consumers on every render.",
        "Async state and caching belong in a dedicated data layer.",
        "Tests need the component wrapped in the appropriate provider.",
      ],
      whenToUse: [
        "Low-frequency, wide-reaching values such as theme or feature flags.",
        "Passing a client-side API object into a subtree.",
        "Avoiding shallow prop drilling through two or three layers.",
      ],
      whenNotToUse: [
        "For high-frequency updates such as drag offsets or cursor positions.",
        "When a store with selectors would prevent broad re-renders.",
        "For server data that should be cached and deduplicated.",
      ],
      code: `"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";

type Session = { user: string; role: "admin" | "member" };
const SessionContext = createContext<Session | null>(null);
const SignOutContext = createContext<() => void>(() => {});

function useSession() {
  const session = use(SessionContext);
  if (!session) throw new Error("useSession must be used inside SessionProvider");
  return session;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState("Ada");
  const session = useMemo<Session>(() => ({ user, role: "admin" }), [user]);
  const signOut = useMemo(() => () => setUser(""), []);
  return (
    <SessionContext value={session}>
      <SignOutContext value={signOut}>{children}</SignOutContext>
    </SessionContext>
  );
}

export function UserBadge() {
  const { user } = useSession();
  return <span>{user || "Guest"}</span>;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why can context cause unnecessary re-renders, and how do you reduce them?",
        answer:
          "Context propagates whenever the provider value changes by Object.is, so a fresh object re-renders every consumer even if it reads one field. Memoize the value, split independent values into separate contexts, or move high-frequency state into a store with selectors. The React 19 use hook changes how you read context, not how propagation works.",
      },
      difficulty: "mid",
    },
    {
      id: "state-redux-toolkit",
      title: "Redux Toolkit",
      purpose:
        "Redux Toolkit is the recommended way to write Redux: configureStore sets up middleware and DevTools, createSlice generates action creators and reducers using Immer, and typed hooks expose dispatch and selectors. It provides one predictable state container with strong team conventions. RTK Query adds server-state caching and invalidation on the same store.",
      advantages: [
        "Immer lets reducers read like mutations while producing immutable updates.",
        "An opinionated structure scales well across large teams.",
        "Predictable transitions support time-travel debugging and middleware.",
        "RTK Query handles caching, deduplication, and cache invalidation.",
      ],
      disadvantages: [
        "More boilerplate and concepts than a small local store.",
        "A global store is easily overused for purely local UI state.",
        "Larger bundle and setup cost than context or Zustand.",
        "Requires discipline around serializable state and pure reducers.",
      ],
      whenToUse: [
        "Large applications where many actors update shared state.",
        "When auditable transitions, DevTools, or custom middleware are required.",
        "When RTK Query can replace hand-written fetching and caching.",
      ],
      whenNotToUse: [
        "For a small app with mostly local component state.",
        "When one context value covers all shared data.",
        "When the smallest possible bundle and API surface matter most.",
      ],
      code: `import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";

type CartState = { items: Record<string, number> };
const initialState: CartState = { items: {} };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    add(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.items[id] = (state.items[id] ?? 0) + 1;
    },
    remove(state, action: PayloadAction<string>) {
      const id = action.payload;
      const next = (state.items[id] ?? 0) - 1;
      if (next <= 0) delete state.items[id];
      else state.items[id] = next;
    },
  },
});

export const { add, remove } = cartSlice.actions;

export const store = configureStore({
  reducer: { cart: cartSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const selectItemCount = (state: RootState) =>
  Object.values(state.cart.items).reduce((total, count) => total + count, 0);`,
      language: "ts",
      interviewQ: {
        question: "What does Redux Toolkit add over raw Redux?",
        answer:
          "It provides configureStore with sensible middleware and DevTools, createSlice that generates action creators and uses Immer for immutable updates, and typed hooks for React components. That removes most boilerplate and common mistakes from hand-written reducers. RTK Query can then manage server data with caching and invalidation in the same store.",
      },
      difficulty: "senior",
    },
    {
      id: "state-zustand",
      title: "Zustand",
      purpose:
        "Zustand is a small external store built on useSyncExternalStore. Components subscribe with selectors and re-render only when their selected slice changes, and the same store can be read outside React. In Next.js App Router apps, create the store per request through context to avoid sharing state between users during server rendering.",
      advantages: [
        "Minimal API and small bundle with no provider required by default.",
        "Selector-based subscriptions limit re-renders to relevant components.",
        "Actions live beside state, and get and set work outside components.",
        "Easy to test in isolation and extend with middleware or persistence.",
      ],
      disadvantages: [
        "Less prescriptive structure than Redux Toolkit for very large teams.",
        "A module-level store is unsafe for per-request server state.",
        "Selectors returning fresh objects need useShallow to avoid re-renders.",
        "DevTools and middleware are opt-in rather than built in.",
      ],
      whenToUse: [
        "Small to medium shared state such as UI panels or filter controls.",
        "When fine-grained subscriptions are needed without a provider.",
        "When non-React code must read or update the same store.",
      ],
      whenNotToUse: [
        "When strict conventions and a middleware ecosystem are required.",
        "For state that can stay local to one component.",
        "For server data that belongs in a dedicated query cache.",
      ],
      code: `import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

type FilterState = {
  query: string;
  tags: string[];
  setQuery: (query: string) => void;
  toggleTag: (tag: string) => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  query: "",
  tags: [],
  setQuery: (query) => set({ query }),
  toggleTag: (tag) =>
    set((state) => ({
      tags: state.tags.includes(tag)
        ? state.tags.filter((item) => item !== tag)
        : [...state.tags, tag],
    })),
}));

export const selectQuery = (state: FilterState) => state.query;
export const selectTags = (state: FilterState) => state.tags;
export const selectTagCount = (state: FilterState) => state.tags.length;
export const useTagSummary = () =>
  useFilterStore(useShallow((state) => ({ count: state.tags.length })));`,
      language: "ts",
      interviewQ: {
        question:
          "How does Zustand decide when to re-render, and what is the server-rendering trap?",
        answer:
          "It uses useSyncExternalStore with your selector and re-renders when the selected value changes by Object.is. A selector that creates a new object each call re-renders every time unless wrapped with useShallow or changed to return a stable primitive. A module-level store is shared across requests on the server, so create a fresh store per request through context in App Router applications.",
      },
      difficulty: "senior",
    },
  ],
};

export default stateManagementTopic;
