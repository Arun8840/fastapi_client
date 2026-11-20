import type { DocTopic } from "../types";

const serverComponentsTopic: DocTopic = {
  id: "server-components",
  title: "React Server Components",
  category: "Next.js",
  summary:
    "How the App Router keeps rendering on the server, reads data during render, and composes server-owned subtrees with interactive client shells.",
  items: [
    {
      id: "server-components-rsc-model",
      title: "The RSC model",
      purpose:
        "Explains how React Server Components run only on the server and emit an RSC Payload that references Client Components instead of shipping server code to the browser.",
      advantages: [
        "Server Component code never enters the client bundle, keeping browser JavaScript small.",
        "Components can read databases, filesystems, and secrets directly during render.",
        "The first response contains server-rendered HTML that crawlers can read without running JavaScript.",
        "Server and Client Components compose into one tree with an explicit module boundary.",
      ],
      disadvantages: [
        "Server Components cannot use state, effects, event handlers, or browser APIs.",
        "Anything passed to a Client Component must be serializable.",
        "Splitting code into server and client module graphs adds mental overhead.",
        "Server-only failures appear while rendering a request rather than in the browser console.",
      ],
      whenToUse: [
        "Page shells and layouts whose output does not depend on browser state.",
        "Data-heavy screens that should fetch close to the data source.",
        "Content that must be present in the initial HTML for SEO.",
      ],
      whenNotToUse: [
        "Widgets driven by state, effects, or event handlers.",
        "Code that reads window, document, localStorage, or other browser APIs.",
        "UI that only appears after a user interaction.",
      ],
      code: `import { Suspense } from 'react';
import { PostList } from './post-list';
import { LikeButton } from './like-button';

export default function Page() {
  return (
    <main>
      <h1>Latest posts</h1>
      <Suspense fallback={<p>Loading posts...</p>}>
        <PostList />
      </Suspense>
      <LikeButton postId="post-1" />
    </main>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the RSC Payload and how is it different from the HTML sent on the first request?",
        answer:
          "The RSC Payload is a serialized description of the rendered component tree. It contains Server Component output plus references to Client Components and their serializable props, but not the Server Component code itself. HTML is generated from that tree for the initial response and helps crawlers and first paint, while React uses the payload to hydrate and to reconcile the tree on later client navigations.",
      },
      difficulty: "mid",
    },
    {
      id: "server-components-server-data-access",
      title: "Data access on the server with async Server Components",
      purpose:
        "Read or fetch data directly during an async Server Component render instead of adding an API round trip or a client-side fetch.",
      advantages: [
        "Credentials and tokens used during the render stay on the server.",
        "No separate API layer is needed for data that only the server should see.",
        "Identical requests can be deduplicated within a single server render.",
        "Awaiting inside Suspense lets slow queries stream in behind a fallback.",
        "Data can be shaped on the server so only minimal props cross the boundary.",
      ],
      disadvantages: [
        "Awaited data delays the segment unless a Suspense boundary provides a fallback.",
        "Values handed to Client Components must be serializable.",
        "The same component cannot serve data that depends on browser-only state.",
        "Reading request-specific data such as cookies can opt the route out of static caching.",
      ],
      whenToUse: [
        "Database queries, filesystem reads, and internal service calls.",
        "Personalized data that needs cookies or headers from the incoming request.",
        "Fetching data before the first paint of a route.",
      ],
      whenNotToUse: [
        "Data that depends on a click, typed value, or other client-only interaction.",
        "Live values that need polling or a subscription in the browser.",
        "Secrets that must never be serialized into Client Component props.",
      ],
      code: `import { cookies } from 'next/headers';
import { getOrders } from '@/lib/orders';

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value ?? '';
  const orders = await getOrders(token);

  return (
    <ul>
      {orders.map((order) => (
        <li key={order.id}>{order.total.toFixed(2)}</li>
      ))}
    </ul>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why can a Server Component use a secret token while a Client Component cannot?",
        answer:
          "Server Component code runs only on the server and is never included in the RSC Payload or client bundle, so credentials used during its render remain there. Only rendered output and serializable props cross the boundary. Passing the token or a raw request object into a Client Component would serialize it into the payload sent to the browser.",
      },
      difficulty: "mid",
    },
    {
      id: "server-components-composition-children",
      title: "Composition across the boundary with children",
      purpose:
        "Pass rendered React elements from a Server Component into a Client Component so server-owned subtrees stay on the server while the outer shell remains interactive.",
      advantages: [
        "Server children keep their server-only code and data access intact.",
        "The interactive shell can own state and handlers without importing server modules.",
        "Slots such as title and children are serializable React elements.",
        "Separating owner from parent makes rendering responsibilities explicit.",
      ],
      disadvantages: [
        "Rendered elements are data, so the client cannot call them as functions.",
        "Plain function props cannot cross the boundary from server to client.",
        "Compound components with static members break when imported across the boundary.",
        "The client entry point must be placed deliberately to avoid pulling in too much code.",
      ],
      whenToUse: [
        "Interactive modals, drawers, or tabs that wrap server-rendered content.",
        "A client shell that positions subtrees fetched on the server.",
        "Passing server output into a third-party client provider or layout.",
      ],
      whenNotToUse: [
        "The client parent needs to call methods on the child directly.",
        "Every part of the subtree must react to fast client-only state changes.",
        "The subtree must be imported and rendered by client code itself.",
      ],
      code: `'use client';

import { useState, type ReactNode } from 'react';

export function Modal({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);

  if (!open) return null;

  return (
    <div role="dialog" aria-label="Details">
      <header>
        {title}
        <button onClick={() => setOpen(false)}>Close</button>
      </header>
      {children}
    </div>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does rendering a server-authored child inside a Client Component not pull the server code into the browser?",
        answer:
          "The JSX for the child is created by a Server Component, so it is already rendered output when it reaches the client. It travels as a serializable React element in the children prop, and the Client Component only decides where to place it. The client graph never imports the Server Component module, so its code and data access stay server-only.",
      },
      difficulty: "senior",
    },
  ],
};

export default serverComponentsTopic;
