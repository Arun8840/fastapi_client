import type { DocTopic } from "../types";

const comparisonTopic: DocTopic = {
  id: "react-comparison",
  title: "React vs Next.js Compared",
  category: "React",
  summary:
    "A side-by-side look at the library versus the framework across rendering, routing, data, tooling, and control, followed by a practical rule for choosing between them.",
  items: [
    {
      id: "react-vs-nextjs-table",
      title: "React vs Next.js Comparison Table",
      purpose:
        "This item frames React and Next.js across the axes interviewers care about: what each one is, how routing is provided, what the default rendering model is, where data is fetched, how much build control you keep, and how steep the learning curve is. The key takeaway is that these are not competing tools: Next.js is React plus an application layer, so the comparison is really about how much of that layer you want the framework to decide. The typed data array below doubles as a compact way to present the same axes in a UI.",
      advantages: [
        "Nature: React is a UI library; Next.js is an opinionated framework built on top of it.",
        "Routing: React requires a router library; Next.js ships file-system routing and nested layouts.",
        "Rendering: React renders on the client by default; Next.js defaults to Server Components with streaming.",
        "Data: React leaves fetching to your stack; Next.js supports async server components and Server Actions.",
        "Control: React maximizes build and runtime control; Next.js trades some control for production defaults.",
      ],
      disadvantages: [
        "A single table flattens nuances such as partial prerendering and incremental adoption.",
        "The learning curve axis depends heavily on your team's existing React experience.",
        "Bundle control is not free: escaping framework conventions usually costs configuration effort.",
        "Both options can produce slow apps, so architecture matters more than the label.",
        "The table compares defaults, not ceilings; a plain React app can add SSR, and Next.js can opt out.",
      ],
      whenToUse: [
        "When an interviewer asks you to contrast React and Next.js out loud.",
        "When documenting an architecture decision for a team choosing a stack.",
        "When reviewing where rendering, routing, and data responsibilities live in a project.",
        "When onboarding developers who confuse the library with the framework.",
      ],
      whenNotToUse: [
        "When deciding between frameworks other than Next.js, such as Remix or Astro.",
        "When you need benchmark numbers rather than qualitative architectural differences.",
        "When the actual constraint is hosting cost or team hiring, not API surface.",
        "When a product decision has already been made and only implementation details remain.",
      ],
      code: `type Axis = {
  name: string;
  react: string;
  nextjs: string;
  leans: "React" | "Next.js" | "Depends";
};

const axes: Axis[] = [
  { name: "Nature", react: "UI library", nextjs: "React framework", leans: "Depends" },
  { name: "Routing", react: "Bring your own router", nextjs: "File-system App Router", leans: "Next.js" },
  { name: "Rendering", react: "Client by default", nextjs: "Server Components by default", leans: "Next.js" },
  { name: "Data", react: "External data layer", nextjs: "Async server data and actions", leans: "Next.js" },
  { name: "Tooling", react: "You pick bundler and build", nextjs: "Turbopack and production defaults", leans: "Next.js" },
  { name: "Control", react: "Maximum control", nextjs: "Conventions with escape hatches", leans: "React" },
  { name: "Learning curve", react: "Hooks and reconciliation", nextjs: "Also RSC and routing rules", leans: "React" }
];

const headers = ["Axis", "React", "Next.js", "Leans"] as const;

export function ComparisonTable({ caption }: { caption: string }) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((header) => <th key={header}>{header}</th>)}
        </tr>
      </thead>
      <tbody>
        {axes.map((axis) => (
          <tr key={axis.name}>
            <td>{axis.name}</td>
            <td>{axis.react}</td>
            <td>{axis.nextjs}</td>
            <td>{axis.leans}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}`,
      language: "tsx",
      interviewQ: {
        question: "What are the main differences between React and Next.js?",
        answer:
          "React is a library concerned with rendering UI from state through components; it does not prescribe routing, data fetching, or a build pipeline. Next.js is a framework on top of React that adds the App Router, Server Components, streaming, Server Actions, and optimized production defaults such as image and font handling. The practical difference is where work happens and who makes the decisions: React leaves those choices to you, while Next.js makes opinionated choices that you can selectively override.",
      },
      difficulty: "junior",
    },
    {
      id: "when-to-pick-which",
      title: "When to Pick React vs Next.js",
      purpose:
        "The decision is driven by product requirements rather than personal preference: SEO and fast first paint favor Next.js, while a self-contained interactive surface or an existing application shell favors plain React. This item turns that reasoning into an explicit set of priorities and a deterministic recommendation. It also highlights the migration path, because adopting Next.js is usually incremental rather than a rewrite.",
      advantages: [
        "Grounds the choice in concrete requirements such as SEO, streaming, and existing infrastructure.",
        "Makes the trade-off explicit between framework convenience and architectural control.",
        "Accounts for team familiarity, which is often the dominant real-world cost.",
        "Recognizes that React and Next.js are complementary, so adoption can be incremental.",
      ],
      disadvantages: [
        "A scoring function cannot capture every organizational constraint.",
        "It treats routing and SSR needs as binary when hybrid setups also exist.",
        "It does not compare other React frameworks that may fit better.",
        "It may understate the cost of refactoring a large client-only application later.",
      ],
      whenToUse: [
        "At the start of a project when choosing the application stack.",
        "When explaining to stakeholders why a framework is or is not worth adopting.",
        "When evaluating whether to move an existing React app onto the App Router.",
        "When interviewing for a role that expects architectural judgment.",
      ],
      whenNotToUse: [
        "When the stack is fixed and the question is about implementation details.",
        "When comparing Next.js against non-React frameworks.",
        "When the decision is driven purely by hosting budget or vendor contracts.",
        "When a prototype needs to ship in hours and conventions would slow it down.",
      ],
      code: `type Priorities = {
  needsSeoAndFastFirstPaint: boolean;
  needsServerDataAndMutations: boolean;
  wantsFileBasedRouting: boolean;
  embedsInExistingBackend: boolean;
  wantsMaximumBuildControl: boolean;
  teamNewToServerComponents: boolean;
};

type Recommendation = {
  choice: "React" | "Next.js";
  reasons: string[];
};

export function recommend(priorities: Priorities): Recommendation {
  const reasons: string[] = [];

  if (priorities.needsSeoAndFastFirstPaint) {
    reasons.push("Server rendering and metadata favor Next.js");
  }
  if (priorities.needsServerDataAndMutations) {
    reasons.push("Async server data and Server Actions favor Next.js");
  }
  if (priorities.wantsFileBasedRouting) {
    reasons.push("Convention-based nested routes favor Next.js");
  }
  if (priorities.embedsInExistingBackend) {
    reasons.push("An existing shell favors a standalone React app");
  }
  if (priorities.wantsMaximumBuildControl) {
    reasons.push("Full bundler and runtime control favors React");
  }
  if (priorities.teamNewToServerComponents) {
    reasons.push("Team ramp-up cost favors a staged React rollout");
  }

  const nextScore = reasons.filter((reason) => reason.includes("favor Next.js")).length;
  const reactScore = reasons.length - nextScore;

  return {
    choice: nextScore >= reactScore && !priorities.embedsInExistingBackend ? "Next.js" : "React",
    reasons
  };
}`,
      language: "ts",
      interviewQ: {
        question:
          "Your team has a React SPA and wants better SEO. Would you rewrite in Next.js?",
        answer:
          "Not necessarily as a big bang rewrite. Next.js is the natural target because it provides Server Components, metadata, prerendering, and streaming, but you can first identify the routes where SEO and first paint actually matter and move those behind the App Router while keeping the rest of the SPA. I would also check whether the team is ready for the client and server boundary, since most migration bugs come from treating server data as if it were client state.",
      },
      difficulty: "mid",
    },
  ],
};

export default comparisonTopic;
