import type { DocTopic } from "../types";

const authSecurityTopic: DocTopic = {
  id: "auth-security",
  title: "Authentication & Security",
  category: "Next.js",
  summary:
    "App Router patterns for Auth.js, sessions, JWTs, XSS, CSRF, CORS and hardened session cookies.",
  items: [
    {
      id: "auth-security-authjs-nextauth",
      title: "Auth.js (NextAuth) in the App Router",
      purpose:
        "Configure Auth.js v5 once in auth.ts, expose its handlers through a catch-all Route Handler, and reuse the auth() helper in Server Components, Server Actions and proxy.ts.",
      advantages: [
        "OAuth, credentials and magic-link flows share one session API instead of bespoke code.",
        "The auth() helper works in Server Components, Route Handlers, Server Actions and Proxy.",
        "Built-in CSRF tokens and signed session cookies reduce common web vulnerabilities.",
        "Adapters add database-backed sessions and user persistence without rewriting call sites.",
      ],
      disadvantages: [
        "The credentials provider still requires your own hashing, throttling and verification.",
        "Each OAuth provider needs external account setup and exact redirect URI registration.",
        "An adapter-backed session adds a database schema and an extra dependency to operate.",
      ],
      whenToUse: [
        "Building a new App Router app that needs social sign-in or a standard session layer.",
        "You want one typed auth helper across server, edge and client boundaries.",
      ],
      whenNotToUse: [
        "A single protected internal tool where a simple signed token is sufficient.",
        "An organization that mandates its own identity SDK and token format.",
      ],
      code: `import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request }) {
      const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
      return isDashboard ? Boolean(auth?.user) : true;
    },
  },
});

export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}`,
      language: "ts",
      interviewQ: {
        question:
          "How do you wire Auth.js v5 into an App Router project and protect a route group?",
        answer:
          "Create auth.ts exporting NextAuth({ providers }) plus handlers, auth, signIn and signOut. Export GET and POST from handlers in app/api/auth/[...nextauth]/route.ts. In proxy.ts, re-export auth as proxy with a matcher, and use the authorized callback to allow or deny /dashboard. Inside a Server Component call await auth() and redirect when session?.user is missing; keep the provider secrets in environment variables such as AUTH_SECRET and AUTH_GITHUB_ID.",
      },
      difficulty: "mid",
    },
    {
      id: "auth-security-sessions",
      title: "Session Management and Authorization",
      purpose:
        "Track the signed-in user across requests with Auth.js sessions, read the session on the server, and combine it with request-time cookies for authorization decisions.",
      advantages: [
        "Sessions are resolved on the server, so tokens never need to live in client JavaScript.",
        "Database sessions can be revoked centrally by deleting the server-side record.",
        "Calling auth() anywhere avoids threading user data through props.",
        "Request-time cookie reads opt the route into dynamic rendering automatically.",
      ],
      disadvantages: [
        "Database sessions add a lookup on every authenticated request.",
        "Cookie-based sessions need a shared store when scaled across regions.",
        "Mixing session reads with full-route caching requires careful Cache Components boundaries.",
      ],
      whenToUse: [
        "You need per-user authorization in layouts, pages, Server Actions or Route Handlers.",
        "You must support immediate logout or forced revocation across devices.",
      ],
      whenNotToUse: [
        "Public marketing pages with no user-specific state.",
        "Stateless webhook endpoints authenticated by signatures instead of users.",
      ],
      code: `import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function getSessionContext() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/login");
  }

  const store = await cookies();
  const deviceId = store.get("device_id")?.value ?? "unknown";

  return {
    email: session.user.email,
    role: session.user.role ?? "viewer",
    deviceId,
  };
}`,
      language: "ts",
      interviewQ: {
        question:
          "What is the difference between authentication, session management and authorization in Next.js?",
        answer:
          "Authentication verifies credentials through a provider or form. Session management keeps that identity across requests, usually with an httpOnly cookie that points to a database record or an encrypted JWT. Authorization decides what the resolved user may access: check await auth() in a Server Component or layout, and enforce the same rule again in the Server Action or Route Handler so client-side hiding is never the only guard.",
      },
      difficulty: "mid",
    },
    {
      id: "auth-security-jwt",
      title: "JWT Sessions with Auth.js Callbacks",
      purpose:
        "Use a stateless JWT session strategy, enrich the token during sign-in and expose the user id to the session without storing server state.",
      advantages: [
        "No database lookup is needed to validate each request.",
        "Works in edge-style runtimes because verification uses the configured secret only.",
        "Callbacks let you attach stable identifiers and roles to the token.",
        "Token lifetime is controlled with maxAge in one place.",
      ],
      disadvantages: [
        "A JWT stays valid until expiry even after the user logs out elsewhere.",
        "Large custom claims inflate every request cookie.",
        "Rotating keys or invalidating individual tokens needs extra infrastructure.",
      ],
      whenToUse: [
        "You want low-latency auth without a session database round trip.",
        "Your deployment runs across multiple regions or edge runtimes.",
      ],
      whenNotToUse: [
        "You need instant global revocation or per-session audit trails.",
        "You must return sensitive data in the token; claims are only protected, not secret from the browser if decoded.",
      ],
      code: `import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        const response = await fetch(process.env.AUTH_API_URL + "/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });
        if (!response.ok) {
          return null;
        }
        return (await response.json()) as { id: string; email: string };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
  },
});`,
      language: "ts",
      interviewQ: {
        question:
          "Why choose JWT sessions over database sessions, and what do you give up?",
        answer:
          "JWT sessions are self-contained and verified with AUTH_SECRET, so they scale without a shared session store and work at the edge. The trade-off is revocation: the token remains usable until maxAge expires, so short lifetimes plus refresh rotation are common. In Auth.js the jwt callback runs when a token is created or updated, and the session callback shapes what the app sees; keep claims minimal because they ride in the cookie on every request.",
      },
      difficulty: "senior",
    },
    {
      id: "auth-security-xss-csrf-cors",
      title: "XSS, CSRF and CORS Defenses",
      purpose:
        "Combine a strict Content Security Policy against XSS, origin checks against CSRF, and an explicit allowlist of CORS origins for API routes in a single Proxy.",
      advantages: [
        "A CSP limits what injected scripts can execute and which origins can frame the app.",
        "SameSite cookies plus Origin verification block most cross-site state-changing requests.",
        "An explicit CORS allowlist prevents arbitrary sites from reading authenticated API data.",
        "Headers applied in Proxy cover every matched route without repeating logic.",
      ],
      disadvantages: [
        "Strict CSP needs nonces or hashes for Next.js inline scripts and third-party widgets.",
        "Origin checks must handle requests that legitimately omit the Origin header.",
        "A misconfigured wildcard CORS policy can silently expose authenticated endpoints.",
      ],
      whenToUse: [
        "You render user-generated content or embed third-party scripts.",
        "Your API is consumed by trusted browser clients on different origins.",
      ],
      whenNotToUse: [
        "Pure server-to-server APIs that never run in a browser.",
        "Static content sites with no forms, cookies or authenticated endpoints.",
      ],
      code: `import { NextRequest, NextResponse } from "next/server";

const allowedOrigins = [
  "https://app.example.com",
  "https://admin.example.com",
];

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");
  const isTrusted = Boolean(origin && allowedOrigins.includes(origin));
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const response = NextResponse.next();

  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'"
  );
  response.headers.set("X-Content-Type-Options", "nosniff");

  if (isApi && request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        ...(isTrusted ? { "Access-Control-Allow-Origin": origin as string } : {}),
      },
    });
  }

  if (isApi && isTrusted) {
    response.headers.set("Access-Control-Allow-Origin", origin as string);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  }

  if (!isApi && request.method !== "GET" && origin && !isTrusted) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};`,
      language: "ts",
      interviewQ: {
        question:
          "How do XSS, CSRF and CORS differ, and which defenses do you apply in Next.js?",
        answer:
          "XSS runs attacker script in your origin, so React escaping, a nonce-based CSP, HttpOnly cookies and sanitized HTML are the defenses. CSRF makes a victim's browser send a state-changing request, so SameSite=Lax or Strict cookies, Origin or Sec-Fetch-Site checks and Auth.js CSRF tokens stop it. CORS is a browser read restriction, not an auth mechanism: return Access-Control-Allow-Origin from an explicit allowlist in Proxy or a Route Handler, add Vary: Origin, and only allow credentials for trusted origins.",
      },
      difficulty: "senior",
    },
    {
      id: "auth-security-secure-cookies",
      title: "Secure Cookie Attributes and Prefixes",
      purpose:
        "Set a session cookie with HttpOnly, Secure, SameSite, path and expiry attributes, and understand the __Secure- and __Host- naming contracts.",
      advantages: [
        "HttpOnly removes the token from document.cookie, blunting XSS token theft.",
        "Secure confines the cookie to HTTPS, preventing leaks on plain HTTP.",
        "SameSite=Lax or Strict stops cross-site sends that drive CSRF attacks.",
        "The __Host- prefix locks the cookie to a host, path and no Domain attribute.",
      ],
      disadvantages: [
        "SameSite=Strict can break legitimate cross-site return flows and deep links.",
        "Secure cookies will not be sent on local HTTP unless you test over HTTPS.",
        "A long MaxAge widens the replay window if a cookie is stolen.",
      ],
      whenToUse: [
        "Storing session identifiers, refresh tokens or CSRF state in the browser.",
        "Hardening an existing cookie that currently lacks SameSite or Secure.",
      ],
      whenNotToUse: [
        "Client-visible preferences that intentionally need JavaScript access.",
        "Non-sensitive analytics identifiers where a short-lived local value is enough.",
      ],
      code: `import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { token } = (await request.json()) as { token: string };
  const store = await cookies();

  store.set("__Host-session", token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}

export async function GET() {
  const store = await cookies();
  const session = store.get("__Host-session")?.value;
  return NextResponse.json({ authenticated: Boolean(session) });
}`,
      language: "ts",
      interviewQ: {
        question:
          "Which cookie flags would you set on a session cookie and why?",
        answer:
          "HttpOnly keeps it away from JavaScript, Secure restricts it to HTTPS, SameSite=Lax or Strict mitigates CSRF, and a bounded MaxAge limits replay. Set path=/ and omit Domain when using the __Host- prefix, which additionally requires Secure. For sensitive flows rotate the identifier on privilege change and clear it with maxAge: 0 on logout. Note that SameSite is a defense in depth measure, not a replacement for CSRF tokens on mutating endpoints.",
      },
      difficulty: "mid",
    },
  ],
};

export default authSecurityTopic;
