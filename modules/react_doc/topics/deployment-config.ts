import type { DocTopic } from "../types";

const deploymentConfigTopic: DocTopic = {
  id: "deployment-config",
  title: "Deployment & Configuration",
  category: "Next.js",
  summary:
    "next.config.ts, Turbopack, environment variables, Vercel, Docker, self-hosting and App Router internationalization.",
  items: [
    {
      id: "deployment-config-next-config-ts",
      title: "Typed next.config.ts",
      purpose:
        "Configure build and runtime behavior with a typed NextConfig object in next.config.ts, including image allowlists and custom headers.",
      advantages: [
        "TypeScript catches misspelled or mistyped options before a deployment.",
        "The config is read by both next dev and next build from one file.",
        "Image remotePatterns restrict optimization to trusted hosts and paths.",
        "headers, redirects and rewrites express edge behavior without a custom server.",
      ],
      disadvantages: [
        "Changing the config requires restarting the dev server.",
        "The config is evaluated at build time, so it cannot read request-time secrets.",
        "A broad wildcard remotePattern can turn the image optimizer into an open proxy.",
      ],
      whenToUse: [
        "You need to allow a CDN host for next/image or add security headers.",
        "You want redirects, rewrites or basePath handled by the framework.",
      ],
      whenNotToUse: [
        "Per-request logic that belongs in Proxy or a Route Handler.",
        "Values that differ per deployment and should stay runtime environment variables.",
      ],
      code: `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.example.com",
        pathname: "/assets/**",
        search: "",
      },
    ],
    qualities: [75, 100],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
      },
    ];
  },
};

export default nextConfig;`,
      language: "ts",
      interviewQ: {
        question:
          "When would you put behavior in next.config.ts instead of Proxy?",
        answer:
          "next.config.ts is read at build time and start-up, so it fits static concerns such as image remotePatterns, qualities, headers, redirects, rewrites and output mode. Proxy runs per request and can inspect cookies, headers and the URL before rendering, which makes it the right place for auth checks, locale redirects and A/B routing. Never put secrets directly in the config; reference environment variables or inject them at runtime instead.",
      },
      difficulty: "junior",
    },
    {
      id: "deployment-config-turbopack",
      title: "Turbopack Configuration in Next.js 16",
      purpose:
        "Customize the default Rust bundler with the top-level turbopack option for aliases, extra roots, webpack loaders and custom file extensions.",
      advantages: [
        "Turbopack is the default bundler for next dev and next build in Next.js 16.",
        "CSS and modern JavaScript work without loader configuration.",
        "resolveAlias and resolveExtensions replace common webpack resolver tweaks.",
        "rules let tested webpack loaders such as @svgr/webpack handle extra file types.",
      ],
      disadvantages: [
        "Only a subset of the webpack loader API is implemented.",
        "Loaders that emit files or transform non-JavaScript output are not supported.",
        "Setting resolveExtensions overwrites the defaults, so you must list every extension.",
      ],
      whenToUse: [
        "You need an alias, a custom extension or an SVG loader in a Next.js 16 project.",
        "A monorepo requires an explicit bundler root for module resolution.",
      ],
      whenNotToUse: [
        "A project with no custom bundler needs; the defaults are sufficient.",
        "A plugin that depends on unsupported webpack loader features; use next build --webpack.",
      ],
      code: `import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(process.cwd()),
    resolveAlias: {
      underscore: "lodash",
    },
    resolveExtensions: [".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
    debugIds: true,
  },
};

export default nextConfig;`,
      language: "ts",
      interviewQ: {
        question:
          "What changed with Turbopack in Next.js 16 and how do you configure it?",
        answer:
          "Turbopack is now the default for both development and production builds, so no flag is needed. Use the top-level turbopack key in next.config.ts; the older experimental.turbo name is only an alias. Available options include root, rules, resolveAlias, resolveExtensions and debugIds. It has built-in CSS and JavaScript support, and many webpack loaders work through its loader runner, but unsupported features require opting out with next dev --webpack or next build --webpack.",
      },
      difficulty: "senior",
    },
    {
      id: "deployment-config-environment-variables",
      title: "Environment Variables: Build Time vs Runtime",
      purpose:
        "Keep secrets server-only, expose deliberately public values with NEXT_PUBLIC_, and read runtime values during dynamic rendering.",
      advantages: [
        "Next.js loads .env.local automatically without extra configuration.",
        "Only NEXT_PUBLIC_ variables are inlined into the client bundle.",
        "connection() marks a Server Component as dynamic so values are read at request time.",
        "One Docker image can be promoted across environments with different runtime values.",
      ],
      disadvantages: [
        "NEXT_PUBLIC_ values are baked into JavaScript during next build and are visible to users.",
        "Variables read during static rendering are frozen at build time.",
        "Destructuring process.env breaks the build-time replacement performed for inlined values.",
      ],
      whenToUse: [
        "Database URLs, API keys and webhook secrets used only on the server.",
        "Public configuration such as an app URL or analytics measurement id.",
      ],
      whenNotToUse: [
        "Secrets that must be read in a Client Component; use a Route Handler instead.",
        "Committing .env files; keep them in .gitignore and inject values in the deployment platform.",
      ],
      code: `import { connection } from "next/server";

export async function GET() {
  await connection();

  const apiKey = process.env.PAYMENTS_API_KEY;
  const publicUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!apiKey || !publicUrl) {
    return Response.json(
      { error: "Missing server configuration" },
      { status: 500 }
    );
  }

  const response = await fetch(publicUrl + "/api/status", {
    headers: { Authorization: "Bearer " + apiKey },
    cache: "no-store",
  });

  return Response.json({ upstream: response.status });
}`,
      language: "ts",
      interviewQ: {
        question:
          "Why must a secret never use the NEXT_PUBLIC_ prefix in Next.js?",
        answer:
          "NEXT_PUBLIC_ variables are replaced with literal values in the client JavaScript bundle during next build, so anyone can read them in the browser. Keep secrets unprefixed and access them only in Server Components, Server Actions or Route Handlers. During static rendering those values are captured at build time, so call connection() or read cookies and headers to opt into dynamic rendering when the value must be resolved per request. Also avoid destructuring process.env because inlining relies on direct property access.",
      },
      difficulty: "mid",
    },
    {
      id: "deployment-config-vercel-docker-self-hosting",
      title: "Vercel, Docker and Self-Hosting",
      purpose:
        "Compare zero-config Vercel deploys with standalone Docker images and a Node self-host, using output file tracing to ship only required files.",
      advantages: [
        "Vercel handles builds, caching, image optimization and Proxy without infrastructure code.",
        "output: standalone copies traced dependencies into a small deployable folder.",
        "A minimal server.js replaces next start and honors PORT and HOSTNAME.",
        "A reverse proxy in front of the Node server absorbs malformed requests and rate limits.",
      ],
      disadvantages: [
        "Self-hosting requires you to manage TLS, CDN caching, image optimization and restarts.",
        "Static exports cannot use Proxy, ISR or other request-time features.",
        "Standalone output does not copy public or .next/static automatically.",
      ],
      whenToUse: [
        "You want fast managed preview deploys or need full control inside your own cluster.",
        "You are building one Docker image promoted through staging and production.",
      ],
      whenNotToUse: [
        "A purely static brochure site that can be served from object storage.",
        "Teams without capacity to monitor and patch a Node runtime.",
      ],
      code: `next build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
HOSTNAME=0.0.0.0 PORT=3000 node .next/standalone/server.js`,
      language: "bash",
      interviewQ: {
        question:
          "How do you deploy a Next.js app with a minimal Docker image?",
        answer:
          "Set output: 'standalone' in next.config.ts so the build traces imports and emits .next/standalone with only the needed node_modules files. In the runtime image copy that folder plus public and .next/static, then start with node server.js and set HOSTNAME and PORT. Use a multi-stage build so build tools never ship in the final image. On Vercel the same code needs no Docker setup because the platform provides the build pipeline, image optimization and CDN; on a self-hosted VM put nginx in front of the Node process.",
      },
      difficulty: "mid",
    },
    {
      id: "deployment-config-i18n",
      title: "Internationalized Routing with [lang] and Proxy",
      purpose:
        "Detect a visitor's locale from Accept-Language in proxy.ts, redirect to a localized path, and let an app/[lang] segment carry the locale into layouts and pages.",
      advantages: [
        "Locale appears in the URL, which makes indexing and sharing unambiguous.",
        "Proxy redirects happen before rendering without shipping detection code to the browser.",
        "A [lang] dynamic segment gives every layout and page the active locale.",
        "metadata alternates.languages can emit hreflang links for each translated route.",
      ],
      disadvantages: [
        "The App Router has no i18n config key in next.config.ts; routing is explicit.",
        "Every special file must live under the locale segment to avoid duplicate layouts.",
        "Dictionary loading and translation management remain application responsibilities.",
      ],
      whenToUse: [
        "A site with several locales that needs SEO-friendly localized URLs.",
        "You want browser language preferences honored on the first visit.",
      ],
      whenNotToUse: [
        "A single-language application with no translation roadmap.",
        "Locale selection that is purely per-user and should never be crawled.",
      ],
      code: `import { NextRequest, NextResponse } from "next/server";

const locales = ["en", "de", "ja"] as const;
const defaultLocale = "en";

function getLocale(request: NextRequest): string {
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const tag = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    const match = locales.find((locale) => locale === tag);
    if (match) {
      return match;
    }
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some(
    (locale) =>
      pathname === "/" + locale || pathname.startsWith("/" + locale + "/")
  );

  if (hasLocale) {
    return NextResponse.next();
  }

  request.nextUrl.pathname = "/" + getLocale(request) + pathname;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico).*)"],
};`,
      language: "ts",
      interviewQ: {
        question: "How do you implement i18n in the Next.js App Router?",
        answer:
          "There is no i18n option in next.config.ts for the App Router. Put routes under app/[lang], nest the root layout there, and use generateStaticParams to prerender known locales. In proxy.ts inspect Accept-Language, skip paths that already start with a supported locale and redirect everything else to the chosen prefix. Load dictionaries on the server with import statements so each locale ships only its own strings, set the html lang attribute, and add metadata alternates.languages so search engines see hreflang equivalents.",
      },
      difficulty: "senior",
    },
  ],
};

export default deploymentConfigTopic;
