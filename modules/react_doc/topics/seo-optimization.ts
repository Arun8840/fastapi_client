import type { DocTopic } from "../types";

const seoOptimizationTopic: DocTopic = {
  id: "seo-optimization",
  title: "SEO & Performance Optimization",
  category: "Next.js",
  summary:
    "Metadata, sitemaps, generated OG images, asset optimization, Core Web Vitals and accessibility in the App Router.",
  items: [
    {
      id: "seo-optimization-generate-metadata",
      title: "generateMetadata for Dynamic Head Tags",
      purpose:
        "Build per-route titles, descriptions, canonical URLs and Open Graph tags from route params and external data, merging with parent segment metadata.",
      advantages: [
        "Metadata resolves on the server and is included in the initial HTML for crawlers.",
        "params, searchParams and the parent metadata promise are all available for dynamic values.",
        "fetch calls here are memoized with the rest of the route's data requests.",
        "A title template in the root layout keeps branding consistent across pages.",
      ],
      disadvantages: [
        "Only Server Components can export metadata or generateMetadata.",
        "A segment cannot export both a metadata object and generateMetadata.",
        "Streaming metadata means bots that do not execute JavaScript may see delayed tags.",
      ],
      whenToUse: [
        "Product, article or profile pages whose title depends on a slug or id.",
        "Routes that need canonical, robots, hreflang or social preview tags.",
      ],
      whenNotToUse: [
        "Static pages where a plain metadata object is simpler and faster.",
        "Client-only modals or widgets that never receive their own URL.",
      ],
      code: `import type { Metadata, ResolvingMetadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const response = await fetch(process.env.API_BASE_URL + "/products/" + slug);
  const product = (await response.json()) as {
    name: string;
    description: string;
  };
  const previousImages = (await parent).openGraph?.images ?? [];

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: "/products/" + slug },
    openGraph: {
      title: product.name,
      description: product.description,
      images: ["/products/" + slug + "/opengraph-image", ...previousImages],
    },
    robots: { index: true, follow: true },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return (
    <main>
      <h1>Product {slug}</h1>
    </main>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "Why is generateMetadata restricted to Server Components, and how does it merge across layouts?",
        answer:
          "Metadata must be resolved before the page renders so it can be placed in the head of the initial HTML. Next.js evaluates metadata from the root layout down to the page and shallow-merges it, so a child replaces duplicate keys and nested objects such as openGraph. In Next.js 15 and later params and searchParams are promises, so await them. Set metadataBase in the root layout to allow relative URLs, and use the parent argument when you want to extend rather than overwrite inherited images.",
      },
      difficulty: "mid",
    },
    {
      id: "seo-optimization-sitemap-robots",
      title: "Sitemap and Robots File Conventions",
      purpose:
        "Generate a sitemap.xml from application data with the sitemap.ts convention and guide crawlers with a matching robots.ts file.",
      advantages: [
        "sitemap.ts is a cached Route Handler that emits valid XML without a build script.",
        "The MetadataRoute.Sitemap type validates fields such as lastModified and changeFrequency.",
        "Dynamic entries from a CMS or database appear as soon as data changes.",
        "robots.ts can allow public paths and disallow private ones in the same format.",
      ],
      disadvantages: [
        "Large sites need generateSitemaps to split indexes into multiple files.",
        "An unfetched source failure can make the sitemap route fail at request time.",
        "Absolute URLs must match the deployed host or canonical tags will disagree.",
      ],
      whenToUse: [
        "Content-driven sites whose URLs change as articles or products are added.",
        "You need a single source of truth shared with canonical metadata.",
      ],
      whenNotToUse: [
        "Tiny static brochure sites where a hand-written sitemap.xml is enough.",
        "Private apps behind authentication that should not be indexed at all.",
      ],
      code: `import type { MetadataRoute } from "next";

const baseUrl = "https://example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const response = await fetch(process.env.API_BASE_URL + "/products");
  const products = (await response.json()) as Array<{
    slug: string;
    updatedAt: string;
  }>;

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: baseUrl + "/products",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...products.map((product) => ({
      url: baseUrl + "/products/" + product.slug,
      lastModified: new Date(product.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}`,
      language: "ts",
      interviewQ: {
        question: "How do you keep a sitemap current for a large Next.js site?",
        answer:
          "Place sitemap.ts in app so Next.js serves it at /sitemap.xml, return a MetadataRoute.Sitemap array and fetch the same data source used by the pages. For tens of thousands of URLs, export generateSitemaps to produce numbered sitemap files and a sitemap index. Pair it with robots.ts that points to the sitemap URL, and ensure metadataBase and canonical URLs use the same production origin so search engines see consistent absolute URLs.",
      },
      difficulty: "mid",
    },
    {
      id: "seo-optimization-open-graph-images",
      title: "Generated Open Graph and Twitter Images",
      purpose:
        "Create share preview images per route with the opengraph-image.tsx convention and ImageResponse from next/og, with alt text for accessibility.",
      advantages: [
        "File conventions wire the resulting og:image and twitter:image tags automatically.",
        "ImageResponse renders JSX to PNG at build time and caches the result by default.",
        "Per-segment files let each product or blog post get a tailored preview.",
        "An accompanying alt txt file adds og:image:alt for screen readers and social clients.",
      ],
      disadvantages: [
        "ImageResponse supports a limited CSS subset, not arbitrary browser styles.",
        "Custom fonts must be loaded from files and add to build size.",
        "Generated images are prerendered unless they use request-time data.",
      ],
      whenToUse: [
        "Blog posts, products or campaign pages shared heavily on social networks.",
        "You want dynamic text such as a title or price baked into the preview.",
      ],
      whenNotToUse: [
        "One generic brand image is acceptable across the whole site.",
        "Routes that must remain a pure static export without route handlers.",
      ],
      code: `import { ImageResponse } from "next/og";

export const alt = "Acme product preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
          color: "white",
          fontSize: 64,
        }}
      >
        {alt}
      </div>
    ),
    size
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "What is the difference between an opengraph-image.png file and opengraph-image.tsx?",
        answer:
          "A static image file placed in a route segment is emitted as-is with generated dimensions and tags, which is simplest for a single design. A .tsx file default-exports a function returning ImageResponse, so the image can include dynamic titles, prices or branding and is prerendered by default. Add opengraph-image.alt.txt for descriptive alt text, and remember generated images are Route Handlers that defer to request time if they read cookies, headers or uncached data.",
      },
      difficulty: "mid",
    },
    {
      id: "seo-optimization-image-font-script",
      title: "next/image, next/font and next/script Together",
      purpose:
        "Optimize visual and third-party payloads: self-host fonts at build time, serve responsive images with reserved space, and load external scripts with an explicit strategy.",
      advantages: [
        "next/font self-hosts fonts at build time, so no browser request goes to Google.",
        "next/image generates a srcset, reserves aspect ratio and avoids layout shift.",
        "next/script strategies keep analytics and widgets off the critical path.",
        "Automatic resource hints reduce connection setup for each asset type.",
      ],
      disadvantages: [
        "Remote images require strict remotePatterns and Next.js 16 requires a qualities allowlist.",
        "Loading several fonts increases the bytes downloaded on every route.",
        "beforeInteractive scripts must live in the root layout and can delay initial work.",
      ],
      whenToUse: [
        "Any production page with hero images, brand typography or analytics tags.",
        "You need predictable LCP and CLS across device sizes.",
      ],
      whenNotToUse: [
        "Tiny SVG icons that are better inlined and need no optimization.",
        "Third-party widgets that only load after explicit user interaction.",
      ],
      code: `import Image from "next/image";
import Script from "next/script";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Image
          src="/brand/logo.png"
          alt="Acme"
          width={120}
          height={40}
          preload
        />
        {children}
        <Script
          src="https://example.com/analytics.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How do next/image, next/font and next/script improve Core Web Vitals?",
        answer:
          "next/image serves a resized modern-format image with explicit width and height so LCP improves and CLS stays low; use preload or fetchPriority for the hero and lazy loading below the fold. next/font downloads and self-hosts font files at build time with a tuned fallback, avoiding layout shift and third-party latency. next/script lets you choose afterInteractive for analytics and lazyOnload for chat widgets so they do not block hydration; beforeInteractive is reserved for critical scripts in the root layout.",
      },
      difficulty: "mid",
    },
    {
      id: "seo-optimization-web-vitals-a11y",
      title: "Core Web Vitals Reporting and Accessibility",
      purpose:
        "Report LCP, INP and CLS with useReportWebVitals from a small Client Component, and keep client navigation understandable through descriptive titles, headings and landmark labels.",
      advantages: [
        "Field metrics from real users reveal regressions that lab scores miss.",
        "metric.rating and metric.name make it easy to route only poor results to analytics.",
        "Next.js announces route changes from document.title, then h1, then the URL path.",
        "eslint-plugin-jsx-a11y catches missing alt text and invalid ARIA at build time.",
      ],
      disadvantages: [
        "useReportWebVitals requires a Client Component and a stable callback reference.",
        "Beacon endpoints need rate limiting or high-traffic sites will flood analytics.",
        "Automated a11y linting cannot replace keyboard and screen-reader testing.",
      ],
      whenToUse: [
        "You are tracking LCP, INP and CLS budgets after a redesign.",
        "You need accessible client-side navigation across many routes.",
      ],
      whenNotToUse: [
        "Static documents with no interactions and no performance budget.",
        "Environments where beacons to an external collector are disallowed.",
      ],
      code: `"use client";

import Link from "next/link";
import { useReportWebVitals } from "next/web-vitals";

const report = (metric: {
  name: string;
  value: number;
  rating: string;
}) => {
  if (metric.rating === "poor" && navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/vitals",
      JSON.stringify({ name: metric.name, value: metric.value })
    );
  }
};

export function WebVitals() {
  useReportWebVitals(report);
  return null;
}

export function AccessibleNav() {
  return (
    <nav aria-label="Primary">
      <Link href="/products">Products</Link>
      <Link href="/about">About</Link>
    </nav>
  );
}`,
      language: "tsx",
      interviewQ: {
        question:
          "How would you investigate a poor INP score and still keep the app accessible?",
        answer:
          "Use useReportWebVitals in a Client Component log the metric name, value and navigationURL, then correlate poor INP with long tasks and break up heavy event handlers or yield to the browser. Keep LCP and CLS healthy with preloaded hero images, self-hosted fonts and reserved dimensions. For accessibility, give every route a unique title and single descriptive h1 so the built-in route announcer works, label landmarks and icon buttons, ensure keyboard focus order and contrast, and respect prefers-reduced-motion.",
      },
      difficulty: "senior",
    },
  ],
};

export default seoOptimizationTopic;
