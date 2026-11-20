import type { DocTopic } from "../types";

const clientComponentsTopic: DocTopic = {
  id: "client-components",
  title: "Client Components",
  category: "Next.js",
  summary:
    "Where the client module graph starts in the App Router, how hooks and browser APIs work, and which values can cross the server and client boundary.",
  items: [
    {
      id: "client-components-use-client-entry",
      title: "'use client' entry points",
      purpose:
        "Use the file-level directive to declare where the client module graph begins when a Server Component renders interactive UI.",
      advantages: [
        "The directive creates an explicit, auditable boundary in the module graph.",
        "Only entry files need it; everything they import joins the client graph automatically.",
        "Server-only modules remain out of the browser bundle.",
        "A small wrapper can make a shared component client-capable without editing that component.",
      ],
      disadvantages: [
        "The directive applies to the whole module and must appear before any imports.",
        "Marking a large tree as client ships more JavaScript to the browser.",
        "Client hooks used without a boundary produce a compiler error.",
        "Imports of server-only code from a client module are rejected at build time.",
      ],
      whenToUse: [
        "Interactive islands rendered inside Server Components.",
        "Components using state, effects, event handlers, or refs.",
        "Wrappers around third-party libraries that require browser JavaScript.",
      ],
      whenNotToUse: [
        "Presentational components with no browser behavior.",
        "Components that fetch server-only data or read secrets.",
        "Modules already inside a client subtree, which are client by inheritance.",
      ],
      code: `'use client';

import { useState } from 'react';

export default function Counter({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = useState(initial);

  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question: "Do I need 'use client' in every file that calls useState?",
        answer:
          "No. The directive marks a module as an entry point to the client module graph, and any module imported from that entry is compiled for the browser as well. A hook-using file must be reachable from a client entry before a Server Component renders it; otherwise the compiler reports that client-only code appeared without a boundary.",
      },
      difficulty: "junior",
    },
    {
      id: "client-components-browser-state-effects",
      title: "Browser APIs, state, and effects",
      purpose:
        "Use state, effects, event handlers, and browser globals in Client Components that render on the server and then hydrate in the browser.",
      advantages: [
        "State and handlers make controls, forms, and filters fully interactive.",
        "Effects can subscribe to events, timers, and observers after hydration.",
        "Browser APIs such as localStorage and window are available in effects.",
        "Client Components still render to HTML on the server for the initial response.",
      ],
      disadvantages: [
        "Their code is shipped to the browser and adds to the JavaScript bundle.",
        "Reading browser globals during render can cause hydration mismatches.",
        "Effects do not run on the server, so effect-driven content is absent from the first HTML.",
        "UI gated behind interaction is not visible to crawlers that do not execute JavaScript.",
      ],
      whenToUse: [
        "Controlled inputs, toggles, drag handles, and live filters.",
        "Reading or writing localStorage, sessionStorage, and other browser APIs.",
        "Subscriptions, resize observers, timers, and imperative event listeners.",
      ],
      whenNotToUse: [
        "Reading secrets, querying a database, or accessing internal services.",
        "Static content that should cost no client JavaScript.",
        "SEO-critical text that must appear without any interaction.",
      ],
      code: `'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = window.localStorage.getItem('theme');
    if (stored === 'dark' || stored === 'light') {
      setTheme(stored);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Switch to {theme === 'light' ? 'dark' : 'light'} mode
    </button>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does reading window during render cause a hydration mismatch, and how do you avoid it?",
        answer:
          "The server has no window object, and even when a value exists it may differ from the browser's value. React then produces different markup on the server and during hydration. Start with a deterministic value in useState, read browser-only values inside useEffect, and render browser-dependent markup only after an effect confirms the mounted state.",
      },
      difficulty: "mid",
    },
    {
      id: "client-components-serializable-props",
      title: "Client graph and serializable props",
      purpose:
        "Describe how code crosses the boundary through imports while data crosses through props, and why only serializable values can travel from server to client.",
      advantages: [
        "The boundary prevents server-only objects and functions from leaking into the payload.",
        "Plain objects, arrays, strings, numbers, and dates have a clear data contract.",
        "Thin client entries keep most of the rendered tree on the server.",
        "Server Functions can cross as references when passed through action props.",
      ],
      disadvantages: [
        "Classes, Maps, Sets, and instances must be converted to plain data.",
        "Arbitrary callbacks passed from a Server Component throw at render time.",
        "All serialized props are visible to the browser, so they must not contain secrets.",
        "TypeScript flags function props unless they are named action or end in Action.",
      ],
      whenToUse: [
        "Passing plain data from a page into an interactive widget.",
        "Defining a narrow client entry around a larger server-owned tree.",
        "Giving a form an action reference that runs on the server.",
      ],
      whenNotToUse: [
        "Passing database rows with methods or other class instances.",
        "Passing an inline event handler from a Server Component.",
        "Passing tokens, credentials, or private fields through props.",
      ],
      code: `'use client';

type Product = { id: string; name: string; price: number };

export function ProductList({
  products,
  addToCartAction,
}: {
  products: Product[];
  addToCartAction: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <form action={addToCartAction}>
            <input type="hidden" name="id" value={product.id} />
            <button type="submit">{product.name}</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does passing onClick from a Server Component to a Client Component throw, and what should you do instead?",
        answer:
          "Functions cannot be serialized into the RSC Payload, so an ordinary callback has no representation on the client. Define the handler inside the Client Component, where it never crosses the boundary, or pass a function marked with 'use server' as an action or a prop ending in Action. The Server Function crosses as a callable reference rather than as serialized source.",
      },
      difficulty: "senior",
    },
  ],
};

export default clientComponentsTopic;
