import type { DocTopic } from "../types";

const introTopic: DocTopic = {
  id: "react-intro",
  title: "What is React / What is Next.js",
  category: "React",
  summary:
    "React is the UI library for composing interfaces from state-driven components; Next.js is the React framework that adds routing, server rendering, and production defaults. Interviewers use this pair to probe whether you understand where the library ends and the framework begins.",
  items: [
    {
      id: "react-what-and-why",
      title: "React: What It Is and Why It Exists",
      purpose:
        "React is a JavaScript and TypeScript library for building user interfaces as a tree of composable components that map application state to DOM output. It was created at Meta to solve the problem of imperative DOM manipulation, where state changes and UI updates easily drift out of sync in large, frequently changing views. React is declarative: you describe the UI for a given state and React reconciles the previous tree with the next one. React 19 extends that model with Actions, the use API, ref as a prop, and a compiler that removes much of the manual memoization burden.",
      advantages: [
        "Declarative rendering makes behavior predictable: state in, view out, with no manual DOM queries.",
        "Component composition plus a large ecosystem of libraries, devtools, and established patterns.",
        "Unidirectional data flow and typed props make large codebases easier to reason about and refactor.",
        "React 19 Actions, Suspense, and the Compiler reduce boilerplate for async transitions and memoization.",
        "A platform-agnostic renderer lets the same component model target web, native, and other surfaces.",
      ],
      disadvantages: [
        "It is a library rather than a framework, so routing, data fetching, and build setup remain your choice.",
        "Correct hook usage requires understanding closures, referential equality, and the dependency array.",
        "Poorly placed state or excessive effects can trigger expensive re-renders.",
        "JSX and the reconciliation mental model have a real learning curve for developers from templating languages.",
        "The API keeps evolving, so older tutorials and patterns are frequently outdated.",
      ],
      whenToUse: [
        "Interactive single-page applications with rich, stateful interfaces.",
        "Teams that want fine-grained control over architecture and rendering strategy.",
        "Embedding interacting widgets into an existing server-rendered page.",
        "Shared component systems consumed by several different hosts or platforms.",
      ],
      whenNotToUse: [
        "A mostly static content site where a client runtime adds unnecessary weight.",
        "Small projects with no interactivity where plain HTML and CSS are enough.",
        "Teams unwilling to invest in React conventions and tooling.",
        "Projects that need routing, SSR, and a data layer decided up front with zero configuration.",
      ],
      code: `"use client";

import { useState } from "react";

type Filter = "all" | "active" | "done";

type Todo = { id: string; title: string; done: boolean };

const initialTodos: Todo[] = [
  { id: "1", title: "Learn React", done: true },
  { id: "2", title: "Ship a component", done: false }
];

export function TodoPanel() {
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState<Filter>("all");

  const visible = todos.filter((todo) =>
    filter === "all" ? true : filter === "done" ? todo.done : !todo.done
  );

  function toggle(id: string) {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo
      )
    );
  }

  return (
    <section>
      <div role="group" aria-label="Filter todos">
        {(["all", "active", "done"] as Filter[]).map((value) => (
          <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {value}
          </button>
        ))}
      </div>
      <ul>
        {visible.map((todo) => (
          <li key={todo.id}>
            <label>
              <input type="checkbox" checked={todo.done} onChange={() => toggle(todo.id)} />
              {todo.title}
            </label>
          </li>
        ))}
      </ul>
      <p>{visible.length} of {todos.length} shown</p>
    </section>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What problem does React solve, and why is it called declarative?",
        answer:
          "React replaces manual imperative DOM updates with a description of the interface derived from state: given the same state you get the same tree, so developers never synchronize the DOM by hand. It is declarative because you express what the UI should look like and React computes the minimal DOM operations through reconciliation. The component model encapsulates markup, logic, and local state into reusable units, which is why it scaled to applications where direct DOM manipulation became unmaintainable.",
      },
      difficulty: "junior",
    },
    {
      id: "nextjs-what-and-why",
      title: "Next.js: What It Is and Why It Exists",
      purpose:
        "Next.js is an opinionated React framework built around the App Router that supplies file-system routing, Server Components, streaming, and production build defaults out of the box. It exists because React deliberately leaves application-level decisions such as routing, data fetching, bundling, and deployment to the developer. Next.js fills those gaps with conventions like app/page.tsx, nested layouts, Server Actions, and optimized images and fonts. Version 16 makes caching explicit through Cache Components and uses Turbopack as the default bundler for both dev and build.",
      advantages: [
        "File-system routing, nested layouts, and route handlers remove most application wiring.",
        "Server Components keep data access and large dependencies off the client by default.",
        "Built-in image, font, metadata, and streaming optimizations improve real-world performance.",
        "Server Actions unify mutations with the component model instead of a separate API layer.",
        "A clear production path with prerendering, incremental adoption, and framework-level defaults.",
      ],
      disadvantages: [
        "You must understand the client and server boundary, including which hooks need use client.",
        "Framework conventions can feel restrictive when you need unusual routing or build behavior.",
        "The caching and rendering model is more complex than a plain client-rendered React app.",
        "Server-only code and serialization rules introduce bugs that do not exist in a pure SPA.",
        "Upgrades can be work because the framework owns more of the stack than React alone.",
      ],
      whenToUse: [
        "Content-heavy sites where SEO, metadata, and fast first paint matter.",
        "Full-stack applications that want routing, data access, and mutations in one project.",
        "Teams that benefit from enforced conventions and sensible production defaults.",
        "Products that need a mix of static shells and personalized streamed content.",
      ],
      whenNotToUse: [
        "A small widget embedded in an app owned by a different framework.",
        "Projects that already have a mature backend, router, and deployment pipeline.",
        "Teams that need complete control over bundling and rendering with no framework opinions.",
        "Offline-first or highly interactive tools that gain little from server rendering.",
      ],
      code: `import Link from "next/link";
import { notFound } from "next/navigation";

type Post = { id: string; title: string; body: string };

async function getPost(id: string): Promise<Post | null> {
  const response = await fetch(\`https://api.example.com/posts/\${id}\`, {
    headers: { Accept: "application/json" }
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Failed to load post");
  return response.json() as Promise<Post>;
}

export default async function PostPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <article>
      <Link href="/posts">All posts</Link>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: \`Post \${id}\` };
}`,
      language: "tsx",
      interviewQ: {
        question:
          "When would you choose Next.js over plain React, and what does it add?",
        answer:
          "Next.js is a framework built on React, so it does not replace React; it supplies the application layer React intentionally omits. That means file-system routing with the App Router, Server Components that fetch data on the server, streaming and Suspense integration, Server Actions for mutations, plus image, font, and metadata handling. You choose it when those needs are real and you benefit from production defaults, and you stay with plain React when you already own the router, backend, and build pipeline or only ship an embedded interactive widget.",
      },
      difficulty: "mid",
    },
  ],
};

export default introTopic;
