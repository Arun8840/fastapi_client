import type { DocTopic } from "../types";

const dataFetchingTopic: DocTopic = {
  id: "data-fetching-topic",
  title: "Data Fetching and Caching",
  category: "Next.js",
  summary:
    "Fetch cache options, time-based and on-demand revalidation, and Server Actions in the Next.js 16 App Router.",
  items: [
    {
      id: "data-fetching-fetch-cache-options",
      title: "Fetch Cache Options",
      purpose:
        "Next.js extends the Web fetch API on the server with cache and next options that decide whether a response enters the persistent Data Cache.",
      advantages: [
        'Caching is opt-in: cache: "force-cache" stores a matching response in the server-side cache.',
        'cache: "no-store" forces a fresh upstream request on every render.',
        "next.tags groups requests so a webhook can invalidate them by name.",
        "Identical GET requests are memoized within one render pass, avoiding duplicate upstream calls.",
      ],
      disadvantages: [
        "The default auto no cache behavior differs between development, build, and request-time rendering.",
        "Conflicting options such as revalidate combined with no-store are ignored with a development warning.",
        "Only 200 responses are stored, and a cache match requires the same URL, method, headers, and body.",
        "Memoization lasts only for a render pass and does not apply inside Route Handlers.",
      ],
      whenToUse: [
        "Server Components that read several APIs with different freshness requirements.",
        "Tagging shared product or post data for targeted invalidation later.",
      ],
      whenNotToUse: [
        "Browser-side requests, where native HTTP cache rules apply instead.",
        "Requests that must never be deduplicated unless you pass an AbortController signal.",
      ],
      code: `type Post = { id: string; title: string };

export default async function BlogPage() {
  const cached = await fetch("https://api.example.com/posts", {
    cache: "force-cache",
    next: { tags: ["posts"] },
  });
  const posts = (await cached.json()) as Post[];

  const live = await fetch("https://api.example.com/status", {
    cache: "no-store",
  });
  const status = (await live.json()) as { healthy: boolean };

  return (
    <main>
      <h1>Blog</h1>
      <p>API healthy: {status.healthy ? "yes" : "no"}</p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the difference between fetch memoization and the Next.js Data Cache?",
        answer:
          'Memoization deduplicates identical GET fetches within a single server render pass and then disappears; it happens automatically for the same URL and options. The Data Cache persists across requests and is opt-in through cache: "force-cache" or a revalidate value. You can bypass memoization by passing an AbortController signal, and Draft Mode bypasses the Data Cache entirely.',
      },
      difficulty: "mid",
    },
    {
      id: "data-fetching-time-based-revalidation",
      title: "Time-Based Revalidation",
      purpose:
        "Expire cached data automatically after a number of seconds using next.revalidate on a fetch or the revalidate route segment option.",
      advantages: [
        "Simple staleness policy with no external webhook or trigger required.",
        "Works with static prerendering and background regeneration of stale pages.",
        "A lower fetch revalidate value lowers the effective route revalidation interval.",
        "revalidate: false caches effectively forever for immutable data.",
      ],
      disadvantages: [
        "Data can be stale for up to the configured window.",
        "Very short windows increase server rendering and upstream API load.",
        "revalidate: 0 prevents caching, and conflicting options are ignored.",
        "If two fetches to the same URL use different values, the lower one wins.",
      ],
      whenToUse: [
        "Content with a known freshness budget such as prices, feeds, or weather.",
        "Pages that are expensive to render but tolerate a short staleness window.",
      ],
      whenNotToUse: [
        "Data that must change immediately after a write; use on-demand revalidation.",
        "Per-request personalized responses that should never be cached.",
      ],
      code: `export const revalidate = 60;

type Product = { id: string; name: string; price: number };

export default async function ProductsPage() {
  const response = await fetch("https://api.example.com/products", {
    next: { revalidate: 60, tags: ["products"] },
  });
  const products = (await response.json()) as Product[];

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          {product.name}: {product.price}
        </li>
      ))}
    </ul>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Which wins if a route exports revalidate = 3600 but a fetch sets next.revalidate = 60?",
        answer:
          'The lower value, 60 seconds, becomes the effective revalidation interval for the route. A per-fetch value below the route default shortens the whole route interval, while two fetches to the same URL with different values also resolve to the lower one. Passing cache: "no-store" together with revalidate is a conflict and both options are ignored.',
      },
      difficulty: "mid",
    },
    {
      id: "data-fetching-revalidate-path",
      title: "revalidatePath",
      purpose:
        "Invalidate cached data on demand for a specific page or layout path so the next visit renders fresh output.",
      advantages: [
        "Targets a concrete URL or route pattern without requiring cache tags.",
        "Can be called from Server Functions and from Route Handlers.",
        'Passing "layout" also invalidates nested layouts and the pages beneath them.',
        'revalidatePath("/", "layout") invalidates all cached data and purges the client cache.',
      ],
      disadvantages: [
        "Cannot be called in Client Components or in proxy.ts.",
        "From a Route Handler it only marks the path; revalidation happens on the next visit.",
        "A page pattern does not invalidate child pages unless you use the layout type.",
        "With rewrites you must pass the destination path, not the visible browser URL.",
      ],
      whenToUse: [
        "A mutation changes data shown by one known route.",
        "Webhook endpoints that must refresh a single page after a CMS publish.",
      ],
      whenNotToUse: [
        "The same data appears on many unrelated routes; prefer tag invalidation.",
        "You need read-your-own-writes immediately in a Server Action; use updateTag instead.",
      ],
      code: `import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-webhook-secret");
  if (secret !== process.env.CMS_WEBHOOK_SECRET) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { slug?: string };
  if (!body.slug) {
    return Response.json({ error: "Missing slug" }, { status: 400 });
  }

  revalidatePath("/blog/" + body.slug);
  return Response.json({ revalidated: true, at: Date.now() });
}
`,
      language: "ts",
      interviewQ: {
        question: "How do revalidatePath and revalidateTag differ?",
        answer:
          'revalidatePath works by URL or route pattern, so it is ideal when one page or layout is affected; a dynamic segment requires the "page" or "layout" type argument. revalidateTag works by cache tag and reaches every route using that data. revalidateTag with a stale-while-revalidate profile marks data stale and refreshes on the next request, while updateTag expires data immediately for read-your-own-writes in Server Actions.',
      },
      difficulty: "senior",
    },
    {
      id: "data-fetching-revalidate-tag",
      title: "revalidateTag",
      purpose:
        "Mark cached data associated with a tag as stale so every page using that tag refreshes on subsequent requests.",
      advantages: [
        "One invalidation reaches all routes that fetched the tagged data.",
        'profile: "max" gives stale-while-revalidate behavior with minimal request latency.',
        'Works with fetch next.tags and with cacheTag inside "use cache" functions.',
        "Can be triggered from a webhook through a Route Handler.",
      ],
      disadvantages: [
        "The single-argument form is deprecated; the profile argument is required.",
        "A request, not the revalidateTag call, actually kicks off the background refresh.",
        "Stale content may still be served unless you pass an object such as { expire: 0 }.",
        "Tags are case-sensitive, capped at 256 characters, and limited to 128 per request.",
      ],
      whenToUse: [
        "Shared entities such as posts or products rendered on several pages.",
        "CMS webhooks that change many URLs at once.",
      ],
      whenNotToUse: [
        "Only one route is affected and a path invalidation is clearer.",
        "You need read-your-own-writes inside a Server Action; use updateTag instead.",
      ],
      code: `import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

type CatalogItem = { id: string; name: string };

export async function GET() {
  const response = await fetch("https://api.example.com/catalog", {
    next: { tags: ["catalog"], revalidate: 3600 },
  });
  const items = (await response.json()) as CatalogItem[];
  return Response.json(items);
}

export async function POST(request: NextRequest) {
  if (request.headers.get("x-webhook-secret") !== process.env.CMS_WEBHOOK_SECRET) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("catalog", "max");
  return Response.json({ revalidated: true, at: Date.now() });
}
`,
      language: "ts",
      interviewQ: {
        question:
          'Why does Next.js recommend revalidateTag(tag, "max") instead of the one-argument form?',
        answer:
          'The one-argument signature is deprecated and behaves like { expire: 0 }, which forces a blocking cache miss. The two-argument form with the "max" cache-life profile marks data stale and serves the old value while fresh data loads in the background. If a caller outside a Server Action needs the value gone immediately, pass { expire: 0 }; inside a Server Action use updateTag for true read-your-own-writes.',
      },
      difficulty: "senior",
    },
    {
      id: "data-fetching-server-actions",
      title: "Server Actions",
      purpose:
        "Run async mutation functions on the server, invoked from forms or transitions, with invalidation and a fresh RSC payload returned in one roundtrip.",
      advantages: [
        "No hand-written API route or client fetch needed for common mutations.",
        "Forms are progressively enhanced and work before JavaScript hydrates.",
        "updateTag, revalidatePath, refresh, redirect, or cookie changes re-render the current route in the same response.",
        "Framework protections include CSRF checks, encrypted action IDs, and a 1MB body limit.",
      ],
      disadvantages: [
        "Actions dispatch sequentially on the client, so Promise.all does not parallelize them.",
        "They are POST endpoints and must authenticate and authorize inside the action.",
        "Action IDs rotate across builds, which can break clients running an old bundle during deployment.",
        "revalidateTag with a stale-while-revalidate profile does not include an immediate re-render.",
      ],
      whenToUse: [
        "Form submissions, creating or updating records, and other user-driven mutations.",
        "Mutations that should return fresh UI for the current route immediately.",
      ],
      whenNotToUse: [
        "Read-only data fetching that belongs in a Server Component.",
        "Public non-mutation APIs for third parties; use a Route Handler instead.",
      ],
      code: `"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(formData: FormData) {
  const cookieStore = await cookies();
  const authorId = cookieStore.get("user_id")?.value;
  if (!authorId) throw new Error("Unauthorized");

  const title = String(formData.get("title") ?? "").trim();
  if (title.length === 0 || title.length > 120) {
    return { error: "Title must be between 1 and 120 characters" };
  }

  const response = await fetch("https://api.example.com/posts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title, authorId }),
    cache: "no-store",
  });
  if (!response.ok) return { error: "Could not save post" };

  revalidatePath("/posts");
  redirect("/posts");
}
`,
      language: "ts",
      interviewQ: {
        question:
          "How do Server Actions return both data and updated UI, and what security steps are still required?",
        answer:
          "When an action calls updateTag, revalidatePath, refresh, redirect, or mutates cookies, Next.js runs the mutation and re-renders the current route in the same HTTP response, streaming the return value and a fresh RSC payload together. revalidateTag with a stale-while-revalidate profile is the exception and refreshes later. Because actions are reachable POST endpoints with auto-generated IDs, you must still authenticate, authorize, validate all FormData, and constrain returned values; framework CSRF and body-size protections are not a substitute.",
      },
      difficulty: "senior",
    },
  ],
};

export default dataFetchingTopic;
