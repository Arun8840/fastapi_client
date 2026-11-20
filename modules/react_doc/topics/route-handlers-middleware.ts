import type { DocTopic } from "../types";

const routeHandlersMiddlewareTopic: DocTopic = {
  id: "route-handlers-middleware-topic",
  title: "Route Handlers, Proxy, and Runtimes",
  category: "Next.js",
  summary:
    "HTTP endpoints, the proxy file convention that replaced middleware, and choosing the Edge or Node.js runtime in the App Router.",
  items: [
    {
      id: "route-handlers-middleware-route-handlers",
      title: "Route Handlers (API Routes)",
      purpose:
        "Define HTTP endpoints with route.ts files that export functions named after HTTP methods, replacing the older pages/api convention.",
      advantages: [
        "Uses Web Request and Response types through NextRequest and Response.json.",
        "Colocated with the App Router and supports dynamic segments, cookies, and headers.",
        "Cache policy is explicit: GET responses are not cached unless you opt in with force-cache.",
        "revalidatePath and revalidateTag can be called here for webhook-driven invalidation.",
      ],
      disadvantages: [
        "Not part of the React tree, so fetch memoization from Server Components does not apply.",
        "Dynamic params are promises in Next.js 16 and must be awaited.",
        "Validation, authentication, and error handling must be implemented yourself.",
        "Streaming or large responses require careful construction of the Response body.",
      ],
      whenToUse: [
        "Webhooks, OAuth callbacks, and endpoints called by external services.",
        "Backend-for-frontend endpoints that reshape or combine upstream data.",
      ],
      whenNotToUse: [
        "Simple UI mutations triggered by your own forms; prefer Server Actions.",
        "Static content that belongs in a Server Component page.",
      ],
      code: `import type { NextRequest } from "next/server";

export const runtime = "nodejs";

type Post = { id: string; title: string };

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const response = await fetch("https://api.example.com/posts/" + id, {
    cache: "no-store",
  });
  if (!response.ok) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const post = (await response.json()) as Post;
  return Response.json(post, {
    headers: { "cache-control": "no-store" },
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await request.json()) as { title?: string };
  if (!body.title) {
    return Response.json({ error: "Missing title" }, { status: 400 });
  }

  return Response.json({ id, title: body.title }, { status: 201 });
}
`,
      language: "ts",
      interviewQ: {
        question:
          "How do Route Handlers differ from the old pages/api routes and from Server Actions?",
        answer:
          "Route Handlers live in app/**/route.ts, export GET, POST, and other HTTP method functions, and use standard Web Request and Response objects. Unlike pages/api they can set cache behavior per fetch and call revalidatePath or revalidateTag. They are not part of the React tree, so fetch memoization does not apply. Use them for external callers and webhooks; use Server Actions for mutations initiated by your own UI, since those get CSRF protections and a re-rendered RSC payload in one request.",
      },
      difficulty: "mid",
    },
    {
      id: "route-handlers-middleware-proxy",
      title: "Proxy (formerly Middleware)",
      purpose:
        "Run code before a route is rendered to redirect, rewrite, or modify request and response headers using proxy.ts at the project root or inside src.",
      advantages: [
        "Executes before rendering, which is ideal for cheap redirects, rewrites, and session checks.",
        "config.matcher limits execution to chosen paths and can exclude static assets.",
        "NextResponse can set request headers, response headers, cookies, and direct responses.",
        "Next.js 16 defaults Proxy to the Node.js runtime, so common Node APIs are available.",
      ],
      disadvantages: [
        "middleware.ts and the middleware() export are deprecated in 16; use proxy.ts and proxy().",
        "You cannot export a runtime config from Proxy; setting one throws an error.",
        "It is not a complete auth boundary because Server Functions are POSTs to page routes that a matcher may skip.",
        "Avoid shared modules and global state, since Proxy can run separately from render code.",
      ],
      whenToUse: [
        "Session redirects, A/B rewrites, and geolocation or correlation headers at the app boundary.",
        "Adding security headers to a well-defined group of routes.",
      ],
      whenNotToUse: [
        "Heavy data access or long-running work; use a Route Handler or Server Component.",
        "Authorization that must be guaranteed for a mutation; check it inside the Server Action too.",
      ],
      code: `import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("session")?.value;

  if (!session && pathname.startsWith("/dashboard")) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  const headers = new Headers(request.headers);
  headers.set("x-request-id", crypto.randomUUID());

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
`,
      language: "ts",
      interviewQ: {
        question:
          "What changed between middleware.ts and proxy.ts in Next.js 16, and what can Proxy not do?",
        answer:
          'Next.js 16 deprecates the middleware.ts file convention and the middleware() function name because "middleware" was confusing and overly broad. The replacement is proxy.ts exporting proxy() or a default function, with the same matcher config and NextRequest and NextResponse APIs; a codemod handles the rename. Interviews still ask about middleware, so describe both names as the same pre-render network boundary. Proxy cannot export a runtime config, and in 16 it defaults to Node.js, unlike earlier Edge-only middleware. Also never rely on it alone for authorization because Server Function POSTs target page routes and can be excluded by a matcher.',
      },
      difficulty: "senior",
    },
    {
      id: "route-handlers-middleware-edge-vs-node-runtimes",
      title: "Edge vs Node.js Runtimes",
      purpose:
        "Choose the JavaScript runtime that executes a route segment: the default Node.js runtime or the Web-standard Edge runtime.",
      advantages: [
        'export const runtime = "edge" gives low-latency execution close to users using Web APIs.',
        'export const runtime = "nodejs" supports the full Node.js ecosystem, native modules, and file access.',
        "The runtime can be set per layout, page, or route.ts file.",
        "Proxy in Next.js 16 always uses Node.js and rejects a runtime export.",
      ],
      disadvantages: [
        "Edge cannot use Node.js built-ins, most database drivers, or native addons.",
        "Edge has tighter bundle and memory limits and fewer self-hosting options.",
        "Node.js functions can have higher cold starts and run in a single region by default.",
        "Earlier Edge-only middleware assumptions no longer hold in Next.js 16.",
      ],
      whenToUse: [
        "Edge for lightweight redirects, token checks, headers, and fetch-only endpoints.",
        "Node.js for database access, file operations, SDKs, and CPU-heavy work.",
      ],
      whenNotToUse: [
        "Edge when your code imports node: modules or a heavy ORM.",
        "Node.js for tiny latency-sensitive rewrites that could run closer to the user.",
      ],
      code: `import type { NextRequest } from "next/server";

export const runtime = "edge";

type Geo = { city: string | null; country: string | null };

export async function GET(request: NextRequest) {
  const city = request.headers.get("x-vercel-ip-city");
  const country = request.headers.get("x-vercel-ip-country");

  const geo: Geo = {
    city: city ? decodeURIComponent(city) : null,
    country: country ?? null,
  };

  return Response.json(geo, {
    headers: { "cache-control": "no-store" },
  });
}
`,
      language: "ts",
      interviewQ: {
        question:
          "How do you select a runtime, and why can't you set one in proxy.ts?",
        answer:
          'Add `export const runtime = "edge"` or `"nodejs"` to a layout, page, or route.ts file. Node.js is the default and is required for native modules, file system access, and most database clients. Edge runs on Web-standard APIs such as fetch, Request, and Response, which keeps it small and fast but rules out Node built-ins. Proxy is a separate file convention that defaults to Node.js in Next.js 16 and throws if you export a runtime config, so runtime choice applies only to route segments.',
      },
      difficulty: "senior",
    },
  ],
};

export default routeHandlersMiddlewareTopic;
