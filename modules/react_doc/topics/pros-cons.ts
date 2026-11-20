import type { DocTopic } from "../types";

const prosConsTopic: DocTopic = {
  id: "react-pros-cons",
  title: "Advantages and Disadvantages of React and Next.js",
  category: "React",
  summary:
    "An interview-oriented balance sheet for both tools: React buys composability and control at the cost of assembling your own application layer, while Next.js buys framework defaults at the cost of mastering the server and client boundary.",
  items: [
    {
      id: "react-advantages-and-disadvantages",
      title: "Advantages and Disadvantages of React",
      purpose:
        "React's strengths come from its small, declarative component model: you can compose typed building blocks, reuse them across hosts, and rely on a mature ecosystem. Its weaknesses come from the same minimalism, because routing, data fetching, caching, and form architecture are decisions you must make and maintain. React 19 softens some of this with Actions and the Compiler, but it does not turn the library into a framework.",
      advantages: [
        "A small, stable core with a huge ecosystem of routers, state managers, and testing tools.",
        "Composition and typed props let teams build design systems that scale across products.",
        "Declarative updates remove manual DOM synchronization and make UI behavior easier to test.",
        "Renderer independence supports web, native, and server-side targets with the same components.",
        "React 19 Actions and the Compiler reduce hand-written memoization and async boilerplate.",
      ],
      disadvantages: [
        "No built-in router, data layer, or build pipeline, so architecture is entirely your responsibility.",
        "Re-render behavior depends on referential equality, which surprises developers new to hooks.",
        "Client-only apps can ship large JavaScript bundles and weaker first paint than server-rendered ones.",
        "Effects are easy to overuse and require careful cleanup to avoid stale closures and leaks.",
        "Rapid evolution means patterns from a few years ago may now be considered anti-patterns.",
      ],
      whenToUse: [
        "When you need a reusable UI layer independent of any particular framework.",
        "When your application already has a router, backend, and deployment strategy.",
        "When interactive widgets must be embedded into pages owned by other systems.",
        "When your team wants to choose each piece of the stack deliberately.",
      ],
      whenNotToUse: [
        "When you expect the framework to decide routing, rendering, and data for you.",
        "When SEO and server-rendered content are hard requirements and you have no SSR plan.",
        "When the team is new to hooks and has no appetite for learning the render model.",
        "When a purely static site would be simpler and cheaper to ship as HTML.",
      ],
      code: `import type { ReactNode } from "react";

type Column<T> = {
  key: keyof T & string;
  label: string;
  render?: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  rows: readonly T[];
  columns: readonly Column<T>[];
  getRowKey: (row: T) => string;
  empty?: ReactNode;
};

export function DataTable<T>({ rows, columns, getRowKey, empty }: DataTableProps<T>) {
  if (rows.length === 0) return <div>{empty ?? "No rows"}</div>;

  return (
    <table>
      <thead>
        <tr>
          {columns.map((column) => <th key={column.key}>{column.label}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column) => (
              <td key={column.key}>
                {column.render ? column.render(row) : String(row[column.key])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type User = { id: string; name: string; active: boolean };

export function UserTable({ users }: { users: User[] }) {
  const columns: Column<User>[] = [
    { key: "name", label: "Name" },
    {
      key: "active",
      label: "Status",
      render: (user) => (user.active ? "Active" : "Inactive")
    }
  ];

  return <DataTable rows={users} columns={columns} getRowKey={(user) => user.id} />;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "If React is so flexible, why do teams still struggle with it?",
        answer:
          "Because flexibility moves decisions to the application team. React gives you a rendering model, not an architecture, so routing, data fetching, caching, and mutation patterns must be chosen and consistently enforced. On top of that, hooks depend on closures and referential equality, so developers who treat effects as lifecycle callbacks often create stale state or unnecessary re-renders. Frameworks such as Next.js reduce the number of choices, but they do not remove the need to understand the underlying React model.",
      },
      difficulty: "mid",
    },
    {
      id: "nextjs-advantages-and-disadvantages",
      title: "Advantages and Disadvantages of Next.js",
      purpose:
        "Next.js trades explicit control for a complete application model: the App Router, Server Components by default, streaming, Server Actions, and built-in optimizations. That makes full-stack React products faster to build and often faster to load. The cost is a larger conceptual surface, since you must reason about serialization boundaries, request-time APIs, and a caching model that became fully explicit in version 16.",
      advantages: [
        "Server Components keep data access and heavy dependencies out of the client bundle.",
        "File-system routing, nested layouts, and loading boundaries remove repetitive setup.",
        "Streaming with Suspense lets a static shell paint while dynamic content resolves.",
        "Server Actions provide mutations with progressive enhancement and no separate API layer.",
        "Built-in metadata, image, font, and route handler support covers common production needs.",
      ],
      disadvantages: [
        "The client and server boundary requires discipline: hooks and browser APIs need use client.",
        "Props crossing from server to client must be serializable, which rules out functions and class instances.",
        "Caching and revalidation are explicit in version 16 and easy to misconfigure.",
        "Request-time APIs such as cookies and searchParams must be awaited and placed inside Suspense.",
        "The framework owns more of the stack, so upgrades and edge-case workarounds cost more.",
      ],
      whenToUse: [
        "Full-stack React apps that need routing, server data, and mutations in one codebase.",
        "Sites where SEO, metadata, and first contentful paint directly affect the business.",
        "Teams that want streaming and partial prerendering without assembling them manually.",
        "Products that benefit from enforced conventions across many developers.",
      ],
      whenNotToUse: [
        "A small interactive widget embedded in a page controlled by another system.",
        "Applications with a mature separate backend where a thin SPA client is sufficient.",
        "Teams that cannot invest in learning Server Components and boundary rules.",
        "Projects that need unsupported runtimes or highly custom bundling behavior.",
      ],
      code: `import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";

type SearchParams = { query?: string; page?: string };

type Result = { id: string; title: string };

async function getResults(query: string, page: number, token: string | undefined) {
  const url = \`https://api.example.com/search?q=\${encodeURIComponent(query)}&page=\${page}\`;
  const response = await fetch(url, {
    headers: token ? { Authorization: \`Bearer \${token}\` } : undefined
  });
  if (!response.ok) throw new Error("Search failed");
  return (await response.json()) as Result[];
}

async function Results({ query, page }: { query: string; page: number }) {
  const token = (await cookies()).get("session")?.value;
  const results = await getResults(query, page, token);

  return (
    <ul>
      {results.map((result) => (
        <li key={result.id}>
          <Link href={\`/items/\${result.id}\`}>{result.title}</Link>
        </li>
      ))}
    </ul>
  );
}

export default function SearchPage({
  searchParams
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main>
      <h1>Search results</h1>
      <Suspense fallback={<p>Loading results...</p>}>
        <PageResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PageResults({
  searchParams
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { query = "", page = "1" } = await searchParams;
  return <Results query={query} page={Number(page) || 1} />;
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the biggest trap when moving from React to the Next.js App Router?",
        answer:
          "Treating every component as a client component. In the App Router components are Server Components by default, so data can be fetched directly but browser hooks and event handlers cannot be used until you add use client. That boundary also forces props to be serializable, and request-time APIs such as cookies and searchParams must be awaited and pushed inside Suspense so the rest of the route can still prerender. Most difficult bugs come from mixing those two worlds without noticing where the boundary sits.",
      },
      difficulty: "senior",
    },
  ],
};

export default prosConsTopic;
