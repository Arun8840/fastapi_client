import type { DocTopic } from "../types";

const renderingTopic: DocTopic = {
  id: "rendering-topic",
  title: "Rendering Strategies",
  category: "Next.js",
  summary:
    "Client and server rendering, prerendering, incremental regeneration, streaming, and hydration in the Next.js 16 App Router.",
  items: [
    {
      id: "rendering-csr",
      title: "Client-Side Rendering (CSR)",
      purpose:
        "Render the UI in the browser with JavaScript: the server returns a minimal shell and React fetches data and builds the interface after hydration.",
      advantages: [
        "Highly interactive interfaces with instant client-side transitions after the initial load.",
        "State lives in the browser, so interactions do not need a server round trip.",
        "Third-party APIs without secrets can be called directly from the browser.",
        "Fits internal dashboards and tools where search indexing is irrelevant.",
      ],
      disadvantages: [
        "Slower first contentful paint because the JavaScript bundle must download and execute first.",
        "Poor SEO and link previews when content only exists after hydration.",
        "Requires explicit loading, error, and race-condition handling for client requests.",
        'In the App Router, "use client" still server-renders HTML; true CSR requires dynamic(..., { ssr: false }).',
      ],
      whenToUse: [
        "Authenticated admin panels, dashboards, and in-editor tools.",
        "Views whose data changes constantly in response to user interaction.",
      ],
      whenNotToUse: [
        "Public marketing pages, blogs, or docs that need search indexing.",
        "Content where a fast first paint on slow devices and networks matters.",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

type Metric = { label: string; value: number };

export default function MetricsPanel() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/metrics", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json() as Promise<Metric[]>;
      })
      .then(setMetrics)
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : "Unknown error");
      });

    return () => controller.abort();
  }, []);

  if (error) return <p role="alert">{error}</p>;

  return (
    <ul>
      {metrics.map((metric) => (
        <li key={metric.label}>
          {metric.label}: {metric.value}
        </li>
      ))}
    </ul>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          'Does adding "use client" to an App Router page give you pure client-side rendering?',
        answer:
          'No. Client Components are still prerendered to HTML on the server and then hydrated. For truly client-only rendering you must opt out of server rendering, for example by loading the component with next/dynamic and { ssr: false } from a Client Component. In practice, use Server Components for the shell and data and "use client" only for interactive islands.',
      },
      difficulty: "junior",
    },
    {
      id: "rendering-ssr",
      title: "Server-Side Rendering (SSR)",
      purpose:
        "Render a route to HTML on every request on the server so each visitor gets fresh, personalized markup rather than a build-time artifact.",
      advantages: [
        "Fresh data per request without waiting for a cache window to expire.",
        "Complete HTML on first load for better SEO and perceived performance.",
        "Request-time APIs such as cookies() and headers() work naturally.",
        "Secrets and database credentials stay on the server.",
      ],
      disadvantages: [
        "A server render happens on every request, costing more than cached output.",
        "Time to first byte depends on the slowest data dependency unless you stream.",
        "Requires a running server and cannot be produced by a static export.",
        "Caching defaults can silently turn an intended dynamic route back into a static one.",
      ],
      whenToUse: [
        "Personalized pages that depend on the current session, cookies, or headers.",
        "Routes where stale content is unacceptable and data changes per request.",
      ],
      whenNotToUse: [
        "Mostly static content that can be prerendered and served from a CDN.",
        "High-traffic pages where a short staleness window is acceptable.",
      ],
      code: `import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

type Order = { id: string; total: number };

async function getOrders(userId: string): Promise<Order[]> {
  const response = await fetch(
    "https://api.example.com/orders?userId=" + userId,
    { cache: "no-store" }
  );
  if (!response.ok) throw new Error("Failed to load orders");
  return response.json() as Promise<Order[]>;
}

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id")?.value ?? "anonymous";
  const orders = await getOrders(userId);

  return (
    <main>
      <h1>Your orders</h1>
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            Order {order.id} - {order.total}
          </li>
        ))}
      </ul>
    </main>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "How do you force per-request server rendering in the Next.js App Router?",
        answer:
          'Use request-time APIs such as await cookies() or await headers(), set cache: "no-store" on fetches, or add `export const dynamic = "force-dynamic"` to the page or layout. Rendering then happens on each request instead of at build time. Streaming with Suspense keeps the shell fast while slower data resolves.',
      },
      difficulty: "mid",
    },
    {
      id: "rendering-ssg",
      title: "Static Site Generation (SSG)",
      purpose:
        "Prerender pages to HTML and RSC payloads at build time so they can be served instantly from a CDN without a server render.",
      advantages: [
        "Fastest possible delivery because output is generated once at build time.",
        "Ideal for CDN caching and excellent Core Web Vitals on static content.",
        "generateStaticParams prebuilds known dynamic routes.",
        "No server compute or upstream API call on the hot path.",
      ],
      disadvantages: [
        "Content is stale until the next build unless you add revalidation.",
        "Build time grows with the number of prerendered pages.",
        "Cannot read request-specific data such as cookies during a static render.",
        "Requires a rebuild or on-demand invalidation when source data changes.",
      ],
      whenToUse: [
        "Marketing pages, documentation, and blogs with content known at build time.",
        "Product catalogs with a manageable number of routes to prebuild.",
      ],
      whenNotToUse: [
        "Pages personalized per user or dependent on request headers.",
        "Content that changes many times a day without a deployment.",
      ],
      code: `type Product = { slug: string; name: string };

export const dynamicParams = false;

export async function generateStaticParams() {
  const response = await fetch("https://api.example.com/products", {
    cache: "force-cache",
  });
  const products = (await response.json()) as Product[];
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const response = await fetch("https://api.example.com/products/" + slug, {
    cache: "force-cache",
  });
  const product = (await response.json()) as Product;

  return (
    <article>
      <h1>{product.name}</h1>
      <p>Slug: {slug}</p>
    </article>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "How does SSG work for dynamic route segments in the App Router?",
        answer:
          "generateStaticParams returns the list of parameter values to prerender at build time. Setting dynamicParams to false makes any other segment return a 404 instead of being rendered on demand. Without that flag, unknown params are rendered and cached at request time.",
      },
      difficulty: "mid",
    },
    {
      id: "rendering-isr",
      title: "Incremental Static Regeneration (ISR)",
      purpose:
        "Keep static prerendering but regenerate pages in the background on a time interval, combining CDN speed with periodically fresh data.",
      advantages: [
        "Stale content is served immediately while a fresh version regenerates in the background.",
        "No deployment required to refresh content on a predictable schedule.",
        "Works with prerendered dynamic params via generateStaticParams.",
        "Reduces load compared with rendering every request on the server.",
      ],
      disadvantages: [
        "Data can be stale for up to the configured window.",
        "The first request after expiry may trigger extra upstream calls.",
        "Very short intervals increase render cost and API traffic.",
        "Not suitable for data that must be correct the instant it changes.",
      ],
      whenToUse: [
        "Content with a known freshness budget such as prices, feeds, or weather.",
        "Expensive pages that tolerate a short staleness window.",
      ],
      whenNotToUse: [
        "Data requiring read-your-own-writes after a mutation.",
        "Fully personalized per-request responses.",
      ],
      code: `export const revalidate = 60;

type Post = { id: string; title: string };

export async function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }];
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await fetch("https://api.example.com/posts/" + id);
  const post = (await response.json()) as Post;

  return (
    <article>
      <h1>{post.title}</h1>
      <p>Post id: {id}</p>
    </article>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question: "What actually happens when a stale ISR page is requested?",
        answer:
          "The currently cached HTML and RSC payload are served immediately, and Next.js kicks off background regeneration of the route. Once the new output is ready it replaces the cached version, so later visits see fresh content. In Server Actions, updateTag or revalidatePath can force an immediate refresh instead of waiting for the timer.",
      },
      difficulty: "mid",
    },
    {
      id: "rendering-streaming",
      title: "Streaming",
      purpose:
        "Send HTML and the RSC payload in chunks so the shell and Suspense fallbacks appear immediately while slower server components keep rendering.",
      advantages: [
        "Users see meaningful layout and fallbacks before the slowest data arrives.",
        "Slow sections no longer block time to first byte for the whole page.",
        "Suspense boundaries provide natural loading UI and independent error isolation.",
        "loading.tsx gives route-level streaming with the file-system convention.",
      ],
      disadvantages: [
        "More moving parts: boundary placement determines what appears first.",
        "Fallbacks can cause layout shift if they do not match final content size.",
        "Debugging is harder because HTML arrives in multiple chunks.",
        "Nothing below a boundary can be used until its data resolves.",
      ],
      whenToUse: [
        "Pages that combine fast and slow data sources.",
        "Product detail pages with reviews, recommendations, or stock fetched separately.",
      ],
      whenNotToUse: [
        "Tiny pages where every data source resolves in a few milliseconds.",
        "Layouts where a partial view would be misleading without all the data.",
      ],
      code: `import { Suspense } from "react";

type Review = { id: string; body: string };

async function Reviews({ productId }: { productId: string }) {
  const response = await fetch(
    "https://api.example.com/products/" + productId + "/reviews"
  );
  const reviews = (await response.json()) as Review[];

  return (
    <ul>
      {reviews.map((review) => (
        <li key={review.id}>{review.body}</li>
      ))}
    </ul>
  );
}

function ReviewsSkeleton() {
  return <div aria-hidden="true">Loading reviews...</div>;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main>
      <h1>Product {id}</h1>
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews productId={id} />
      </Suspense>
    </main>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "How do Suspense and loading.tsx relate to streaming in the App Router?",
        answer:
          "An async Server Component throws a promise while data is pending, letting React stream the surrounding shell and the Suspense fallback first, then swap in the resolved component within the same response. A loading.tsx file automatically wraps the page segment in a Suspense boundary so you get that behavior without manually adding one.",
      },
      difficulty: "senior",
    },
    {
      id: "rendering-hydration",
      title: "Hydration and Hydration Errors",
      purpose:
        "Hydration is React attaching event handlers to server-rendered HTML in the browser. A hydration error occurs when the client tree does not match the server markup.",
      advantages: [
        "Reuses server HTML instead of rebuilding the DOM, giving a fast first paint.",
        "React recovers from many mismatches by falling back to client rendering of the affected subtree.",
        "Clear development warnings point to the component that produced the mismatch.",
        "Stable initial state keeps SSR and CSR output identical.",
      ],
      disadvantages: [
        "Date.now(), Math.random(), or locale formatting during render easily causes mismatches.",
        "Reading window, document, or localStorage during render breaks server rendering.",
        "Invalid HTML nesting such as a div inside a p triggers browser fixes that React cannot predict.",
        "Browser extensions or third-party scripts can mutate markup before React hydrates.",
      ],
      whenToUse: [
        "Any Client Component that must be interactive after a server render.",
        "Pages displaying browser-only values such as viewport size, theme, or local time.",
      ],
      whenNotToUse: [
        "Purely static markup with no client interactivity; keep it in a Server Component.",
        "Cases where you can derive the value on the server from cookies or headers instead.",
      ],
      code: `"use client";

import { useEffect, useState } from "react";

function LocalClock() {
  const [time, setTime] = useState("Loading time...");

  useEffect(() => {
    function update() {
      setTime(new Date().toLocaleTimeString());
    }
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <time>{time}</time>;
}

export default function BrowserOnlyPanel() {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    function update() {
      setWidth(window.innerWidth);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div>
      <LocalClock />
      <p>Viewport width: {width}</p>
    </div>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What causes a hydration error and how do you fix it in Next.js?",
        answer:
          "It means the HTML produced on the server differs from what React renders on the client. Common causes are time, random values, browser globals read during render, locale differences, and invalid HTML nesting. Render a stable placeholder on both sides and move browser-only reads into useEffect, use dynamic with ssr: false for client-only components, or use suppressHydrationWarning sparingly for unavoidable text or attribute differences.",
      },
      difficulty: "mid",
    },
  ],
};

export default renderingTopic;
