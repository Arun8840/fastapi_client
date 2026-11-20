import type { DocTopic } from "../types";

const navigationTopic: DocTopic = {
  id: "navigation",
  title: "App Router Navigation",
  category: "Next.js",
  summary:
    "Moving between App Router routes with Link and the navigation hooks, plus server-side redirects for guards and mutations.",
  items: [
    {
      id: "navigation-link",
      title: "Link",
      purpose:
        "Navigate between App Router routes with a component that renders an anchor and upgrades same-origin navigation to a client-side transition.",
      advantages: [
        "Client-side transitions avoid a full document reload and preserve client state.",
        "In production, links are prefetched in the background when they enter the viewport.",
        "It renders a real anchor, so crawlers, copy-link, and modifier clicks still work.",
        "Props such as replace, scroll, and onNavigate give fine control over transitions.",
      ],
      disadvantages: [
        "Prefetching can generate extra requests on pages with many links.",
        "External destinations should use a plain anchor instead.",
        "Prefetching is disabled in development, so behavior differs from production.",
        "Default prefetch behavior differs between static and dynamic routes.",
      ],
      whenToUse: [
        "Internal navigation in lists, menus, and cards.",
        "Links to dynamic routes built from data.",
        "Any anchor that should become a client-side transition.",
      ],
      whenNotToUse: [
        "External URLs, downloads, or mailto links.",
        "Navigation triggered only by logic after an action or mutation.",
      ],
      code: `import Link from 'next/link';

export function PostLink({ slug, title }: { slug: string; title: string }) {
  return (
    <Link href={\`/blog/\${slug}\`} prefetch={false}>
      {title}
    </Link>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What does Link prefetch in production, and when would you disable it?",
        answer:
          "When a link enters the viewport, Next.js fetches the target route and its data in the background. Static routes are prefetched in full, while dynamic routes are prefetched down to the nearest loading boundary by default. Use prefetch={false} for very large link lists or costly routes where those background requests are not worthwhile.",
      },
      difficulty: "junior",
    },
    {
      id: "navigation-use-router",
      title: "useRouter",
      purpose:
        "Navigate programmatically from a Client Component using the App Router's useRouter hook from next/navigation.",
      advantages: [
        "Handles destinations computed at runtime after validation or a submission.",
        "push, replace, back, forward, refresh, and prefetch cover common navigation needs.",
        "router.refresh re-requests server data for the current route without discarding client state.",
        "Works for flows that should not render an anchor element.",
      ],
      disadvantages: [
        "It is a Client Component hook and requires 'use client'.",
        "The App Router hook comes from next/navigation, not next/router.",
        "It cannot be called from a Server Component or from an event handler there.",
        "Programmatic navigation does not produce a crawlable anchor on its own.",
      ],
      whenToUse: [
        "Redirecting after a form submission or mutation.",
        "Updating search parameters from a custom control.",
        "Going back to a previous page or refreshing server data.",
      ],
      whenNotToUse: [
        "Ordinary navigational links between pages.",
        "Server-side auth guards, where redirect is the right tool.",
      ],
      code: `'use client';

import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';

export function SearchRedirect() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = String(data.get('q') ?? '');
    router.push(\`/search?q=\${encodeURIComponent(query)}\`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="q" aria-label="Search" />
      <button type="submit">Search</button>
    </form>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the difference between router.push and router.replace, and what does router.refresh do?",
        answer:
          "push adds a new browser history entry, while replace overwrites the current entry so Back skips that step. refresh re-requests the current route's server render and reconciles the new RSC payload while preserving Client Component state, which is useful after server-side data changes.",
      },
      difficulty: "mid",
    },
    {
      id: "navigation-use-pathname",
      title: "usePathname",
      purpose:
        "Read the current URL path in a Client Component to drive active states, conditional chrome, or page-level analytics.",
      advantages: [
        "No need to thread the current path through component props.",
        "Updates when a client-side navigation changes the route.",
        "Returns the resolved path, including values filled into dynamic segments.",
        "A small hook with no configuration or provider required.",
      ],
      disadvantages: [
        "Client Components only; it is not available in Server Components.",
        "It does not expose search parameters or hash values.",
        "Consuming components re-render whenever the pathname changes.",
        "Path-dependent content cannot be decided by a persistent layout itself.",
      ],
      whenToUse: [
        "Highlighting the active link in a navigation bar.",
        "Rendering conditional headers or breadcrumbs.",
        "Sending path-keyed analytics events.",
      ],
      whenNotToUse: [
        "Making server-side data-fetching decisions.",
        "Reading query strings, which requires useSearchParams.",
      ],
      code: `'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/settings', label: 'Settings' },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? 'page' : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why can't usePathname be called in a layout Server Component?",
        answer:
          "It is a client hook that subscribes to router state, while layouts are Server Components by default and may not re-render on navigation. Put the hook in a small Client Component such as a navigation bar and render that component from the layout.",
      },
      difficulty: "junior",
    },
    {
      id: "navigation-use-search-params",
      title: "useSearchParams",
      purpose:
        "Read the read-only query string in a Client Component and wrap it in Suspense where prerendering requires a boundary.",
      advantages: [
        "Reacts to query string changes after client-side navigation.",
        "Exposes the familiar read-only URLSearchParams API.",
        "Ideal for shareable filters, pagination, and search terms.",
        "A Suspense boundary lets the rest of the route remain prerendered.",
      ],
      disadvantages: [
        "A statically rendered route fails its production build without a Suspense boundary.",
        "The subtree up to the closest boundary is client-rendered during prerendering.",
        "It is not supported in Server Components, which should read the searchParams prop.",
        "It returns a read-only object; updates require Link or useRouter.",
      ],
      whenToUse: [
        "Search boxes, filter chips, and sort controls.",
        "Displaying UI state that lives in the URL.",
        "Reading query values in a small client subtree inside a static page.",
      ],
      whenNotToUse: [
        "Fetching server data, where the page's searchParams prop is a better fit.",
        "Storing sensitive values, since URLs are visible and commonly logged.",
      ],
      code: `'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function SearchSummary() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') ?? '';

  return <p>Results for {query}</p>;
}

export function SearchHeader() {
  return (
    <Suspense fallback={<p>Loading search...</p>}>
      <SearchSummary />
    </Suspense>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why does Next.js require a Suspense boundary around useSearchParams?",
        answer:
          "On a prerendered route the query string is unknown at build time, so the subtree reading it must be client-rendered. Suspense marks exactly that subtree and supplies fallback HTML for the initial response. Without a boundary a production build fails with the missing-Suspense-with-CSR-bailout error, even though development may appear to work.",
      },
      difficulty: "mid",
    },
    {
      id: "navigation-redirect",
      title: "redirect",
      purpose:
        "Stop rendering and send the user to another URL from server code such as a Server Component, Server Function, or route handler.",
      advantages: [
        "Runs during rendering so unauthorized content is never shown.",
        "Works in Server Components, Server Functions, and route handlers.",
        "Uses the right redirect response, with permanentRedirect available for 308.",
        "Returns the never type, so no extra return statement is needed.",
      ],
      disadvantages: [
        "Throws internally and must be called outside try/catch blocks.",
        "It is not for click handlers in Client Components; use useRouter there.",
        "The history type argument has no effect when used in a Server Component.",
        "It cannot be used after a response has already streamed to the browser.",
      ],
      whenToUse: [
        "Authentication and authorization guards.",
        "Redirecting after a successful mutation in a Server Function.",
        "Canonicalizing locale or trailing-slash URLs.",
      ],
      whenNotToUse: [
        "Reporting a missing resource, where notFound is clearer.",
        "Client-side event handlers.",
        "Simple navigation between ordinary pages.",
      ],
      code: `import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function AccountPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session');

  if (!session) {
    redirect('/login');
  }

  return <h1>Account</h1>;
}
`,
      language: "tsx",
      interviewQ: {
        question: "Why shouldn't you wrap redirect() in a try/catch?",
        answer:
          "redirect throws a special NEXT_REDIRECT error that Next.js uses to stop rendering and produce the redirect response. Catching it swallows the signal and the navigation never happens. Call it outside the try block, and reach for permanentRedirect when the move is intended to be permanent.",
      },
      difficulty: "mid",
    },
  ],
};

export default navigationTopic;
