import type { DocTopic } from "../types";

const routingTopic: DocTopic = {
  id: "routing",
  title: "App Router Routing",
  category: "Next.js",
  summary:
    "File-system routing in the App Router: router choice, layouts and templates, groups, dynamic and parallel routes, interception, and per-segment feedback files.",
  items: [
    {
      id: "routing-app-vs-pages",
      title: "App Router vs Pages Router",
      purpose:
        "Compare the app directory routing model with the older pages directory and understand which one new Next.js 16 work should use.",
      advantages: [
        "App Router is the recommended model for new applications and receives new features first.",
        "Nested layouts, Server Components, and route handlers share one file-system convention.",
        "Pages Router remains supported, so large apps can migrate route by route.",
        "App Router co-locates data loading with the component that renders the result.",
      ],
      disadvantages: [
        "The two routers use different data-fetching APIs and are not interchangeable inside one route tree.",
        "App Router requires understanding the server and client boundary.",
        "Pages Router relies on special functions such as getStaticProps and a custom _app file.",
        "Some Pages Router features, such as shallow routing, have no direct App Router equivalent.",
      ],
      whenToUse: [
        "Starting a new application on Next.js 16.",
        "Building nested layouts with streaming and server rendering.",
        "Incrementally migrating a legacy app one route at a time.",
      ],
      whenNotToUse: [
        "A new project that must stay on the Pages Router for compatibility.",
        "Routes that depend on Pages Router-only APIs such as getServerSideProps.",
      ],
      code: "app/\n  layout.tsx\n  page.tsx\n  blog/[slug]/page.tsx\n  api/health/route.ts\npages/\n  _app.tsx\n  index.tsx\n  posts.tsx\n",
      language: "txt",
      interviewQ: {
        question:
          "Can App Router and Pages Router coexist in one Next.js 16 project?",
        answer:
          "Yes. The app and pages directories can live side by side, and a route in app takes precedence when both define the same path. Their data models are separate: App Router uses async Server Components and functions such as cookies, while Pages Router uses getStaticProps or getServerSideProps. New capabilities land in App Router first, so new work should start there.",
      },
      difficulty: "junior",
    },
    {
      id: "routing-layouts",
      title: "Layouts",
      purpose:
        "Define shared UI that wraps route segments, persists across navigations, and preserves client state while child pages change.",
      advantages: [
        "Shared navigation and chrome are declared once per segment.",
        "Layouts persist during client navigation, so client state inside them survives.",
        "Nested layouts can scope a shell to one section of the tree.",
        "They are Server Components by default and need no client JavaScript.",
      ],
      disadvantages: [
        "A layout does not re-render when navigating between its child pages.",
        "Layouts do not receive the searchParams prop, which avoids stale query values.",
        "The root layout must render html and body tags.",
        "Dynamic params arrive as a promise and must be awaited.",
      ],
      whenToUse: [
        "Global headers, footers, and providers.",
        "Section-specific sidebars or navigation shells.",
        "Keeping state such as an open sidebar across child routes.",
      ],
      whenNotToUse: [
        "Active link styling that depends on the current pathname.",
        "Data that must refresh on every navigation within the same layout.",
      ],
      code: `import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>Site header</header>
        {children}
      </body>
    </html>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Why doesn't a layout re-render when you navigate between its child pages?",
        answer:
          "Next.js preserves shared layouts during client-side navigation and replaces only the segments that changed, so client state in the layout survives. Use usePathname in a Client Component for path-dependent styling, or use a template when a fresh instance on every navigation is what you want.",
      },
      difficulty: "mid",
    },
    {
      id: "routing-templates",
      title: "Templates",
      purpose:
        "Wrap a route segment with a component that is remounted on each navigation, resetting child state and rerunning effects.",
      advantages: [
        "Every navigation creates a fresh instance with a unique key.",
        "Child Client Components reset their state automatically.",
        "Effects can resynchronize for each new route.",
        "Suspense fallbacks inside a template appear again on every navigation.",
      ],
      disadvantages: [
        "State such as an open form or input value is lost on navigation.",
        "Remounting adds extra work compared with a persistent layout.",
        "It is not a replacement for a shared layout.",
        "Overusing it can make navigation feel like a full reload.",
      ],
      whenToUse: [
        "Enter animations tied to route changes.",
        "Resetting a controlled input or multi-step wizard between pages.",
        "Rerunning an effect whenever the route changes.",
      ],
      whenNotToUse: [
        "Shared navigation that should keep its state.",
        "Expensive UI that should not remount during navigation.",
      ],
      code: `'use client';

import { useEffect, type ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.scrollTo({ top: 0 });
  }, []);

  return <div className="page-enter">{children}</div>;
}
`,
      language: "tsx",
      interviewQ: {
        question: "How does a template differ from a layout?",
        answer:
          "Both wrap pages, but a layout is preserved across navigations while a template is keyed by route and remounts its children. Choose a layout for a persistent shell and a template when state or effects must reset on every navigation.",
      },
      difficulty: "mid",
    },
    {
      id: "routing-route-groups",
      title: "Route groups",
      purpose:
        "Organize routes with parenthesized folders that affect layout nesting without adding a segment to the public URL.",
      advantages: [
        "Organizational folders do not appear in the URL.",
        "Different sections can define their own root layouts.",
        "Teams can group routes by feature without changing paths.",
        "A shared layout can be scoped to a subset of sibling routes.",
      ],
      disadvantages: [
        "Two groups cannot resolve to the same URL path.",
        "Group names are easy to confuse with real segments.",
        "Private folders require an underscore prefix instead.",
        "Multiple root layouts require removing a single app-level root layout.",
      ],
      whenToUse: [
        "Separate marketing and authenticated shells.",
        "Organizing a large route tree by feature.",
        "Defining more than one root layout.",
      ],
      whenNotToUse: [
        "When the folder name should be part of the URL.",
        "When one shared layout already solves the problem.",
      ],
      code: "app/\n  (marketing)/\n    layout.tsx\n    page.tsx\n    about/page.tsx\n  (app)/\n    layout.tsx\n    dashboard/page.tsx\n",
      language: "txt",
      interviewQ: {
        question:
          "How do route groups allow more than one root layout in an App Router project?",
        answer:
          "Each group folder can contain its own layout.tsx with html and body tags, and the group name is stripped from the URL. When using several root layouts there must be no single app/layout.tsx above them, and each top-level route must belong to exactly one group.",
      },
      difficulty: "senior",
    },
    {
      id: "routing-dynamic-routes",
      title: "Dynamic routes",
      purpose:
        "Match URL segments with bracket folders, read the awaited params object, and pre-render known values with generateStaticParams.",
      advantages: [
        "One file handles every matching value of a path segment.",
        "generateStaticParams can pre-render known values at build time.",
        "Catch-all and optional catch-all segments cover nested paths.",
        "notFound provides a clean response for missing records.",
      ],
      disadvantages: [
        "params is a promise in Next.js 16 and must be awaited.",
        "Unknown slugs need explicit notFound handling.",
        "Catch-all segments can overlap with more specific routes.",
        "Pre-rendering dynamic routes requires a known parameter list.",
      ],
      whenToUse: [
        "Blog posts, product detail pages, and user profiles.",
        "Documentation trees with nested slugs.",
        "Any route whose identifier belongs in the path rather than the query string.",
      ],
      whenNotToUse: [
        "Fixed pages with a single URL.",
        "Filtering that belongs in search parameters.",
        "Behavior that should live in a route handler instead of a page.",
      ],
      code: `import { notFound } from 'next/navigation';
import { getPost } from '@/lib/posts';

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return [{ slug: 'hello-world' }, { slug: 'routing-basics' }];
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article>
      <h1>{post.title}</h1>
    </article>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question: "Why do you need to await params in a Next.js 16 page?",
        answer:
          "params is a Promise so Next.js can resolve route values as part of streaming rendering. Synchronous access is no longer supported in Next.js 16; declare the component async and await params, or unwrap it with React's use in a Client Component page.",
      },
      difficulty: "mid",
    },
    {
      id: "routing-parallel-routes",
      title: "Parallel routes",
      purpose:
        "Render multiple independent pages into named slots of one layout so each panel can navigate and stream separately.",
      advantages: [
        "Several pages can render side by side in a single layout.",
        "Each slot can declare its own loading and error UI.",
        "Soft navigation keeps other slots on their active subpages.",
        "Slots are ideal for dashboards, feeds, and modal areas.",
      ],
      disadvantages: [
        "Unmatched slots need default.tsx or a full reload renders a 404.",
        "Slots do not add segments to the URL.",
        "Slots at the same level cannot mix static and dynamic rendering.",
        "More files and layout props must be coordinated.",
      ],
      whenToUse: [
        "Dashboard panels that update independently.",
        "A feed with a separate overlay slot.",
        "Conditional UI regions driven by the current route.",
      ],
      whenNotToUse: [
        "Simple single-column pages.",
        "Cases where every panel needs its own ordinary shareable URL.",
      ],
      code: `import type { ReactNode } from 'react';

export default function DashboardLayout({
  children,
  team,
  analytics,
}: {
  children: ReactNode;
  team: ReactNode;
  analytics: ReactNode;
}) {
  return (
    <section>
      {children}
      <div className="panels">
        {team}
        {analytics}
      </div>
    </section>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question: "Why do parallel routes need a default.tsx file?",
        answer:
          "During client navigation Next.js remembers which subpage was active in each slot, but after a full page load it cannot recover that state from the URL. default.tsx supplies a fallback for unmatched slots; without it Next.js renders a 404 for those slots.",
      },
      difficulty: "senior",
    },
    {
      id: "routing-intercepting-routes",
      title: "Intercepting routes",
      purpose:
        "Load a route from another part of the app inside the current layout using segment matchers, commonly to display a shareable modal.",
      advantages: [
        "Overlay content without taking the user out of the current context.",
        "The URL still represents the intercepted route and can be shared.",
        "Combining with a slot preserves the background page.",
        "A hard navigation automatically falls back to the full page.",
      ],
      disadvantages: [
        "The (.) and (..) matchers follow route segments, not folders.",
        "Parallel slot folders are ignored when counting segment levels.",
        "Interception only happens on client-side navigation.",
        "A complete modal pattern also needs a parallel slot and default.tsx.",
      ],
      whenToUse: [
        "Photo or product quick views over a feed.",
        "Login or cart modals that also have dedicated pages.",
        "Overlay UI whose state should be linkable.",
      ],
      whenNotToUse: [
        "Content that must always occupy the full page.",
        "Forms that should not appear over unrelated context.",
        "Purely local UI that never needs a URL.",
      ],
      code: "app/\n  layout.tsx\n  feed/\n    page.tsx\n    @modal/\n      default.tsx\n      (..)photo/\n        [id]/\n          page.tsx\n  photo/\n    [id]/\n      page.tsx\n",
      language: "txt",
      interviewQ: {
        question:
          "What happens when a user refreshes a URL that was showing an intercepted modal?",
        answer:
          "A refresh is a hard navigation, so interception is skipped and the real route renders as a full page. The matcher applies only to client-side transitions from the segment that defines it, which is why the same path also has a normal page.",
      },
      difficulty: "senior",
    },
    {
      id: "routing-loading-error-not-found",
      title: "Loading, error, and not-found UI",
      purpose:
        "Use per-segment special files to show streaming fallbacks, recover from render errors, and render custom 404 responses.",
      advantages: [
        "loading.tsx wraps the segment in a Suspense boundary with an instant fallback.",
        "error.tsx catches render errors and supplies a reset callback.",
        "notFound renders a custom 404 and can be triggered from a page.",
        "global-error.tsx handles failures in the root layout.",
      ],
      disadvantages: [
        "error.tsx must be a Client Component.",
        "An error boundary does not catch errors in the layout above it.",
        "loading.tsx does not replace a layout that is already visible.",
        "Detailed fallbacks can flash on very fast routes.",
      ],
      whenToUse: [
        "Routes with slow or variable data fetching.",
        "Per-section error recovery with a retry button.",
        "Custom 404 pages for missing records.",
      ],
      whenNotToUse: [
        "Inline spinners for one component; use a local Suspense boundary.",
        "Silently hiding programming errors without reporting them.",
        "Replacing server-side validation with a generic error page.",
      ],
      code: `'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
`,
      language: "tsx",
      interviewQ: {
        question:
          "Where does loading.tsx apply and how does it relate to Suspense?",
        answer:
          "Next.js wraps the segment's page and its children in a Suspense boundary and uses loading.tsx as the fallback. The layout above that segment stays visible while the page streams in. For finer control over which content waits, place Suspense boundaries manually inside the tree.",
      },
      difficulty: "mid",
    },
  ],
};

export default routingTopic;
