import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FeaturePage } from "@/components/feature-page";
import { ToolLogo } from "@/components/tool-logo";
import { getSlimTools } from "@/lib/catalog";
import { PRICING_MODEL_LABEL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Beginner Guide",
  description: "New to building software? A plain-language walk-through of the parts of a web app — and beginner-friendly tools for each one.",
  alternates: { canonical: "/start" },
};

const STEPS: { title: string; body: string; picks: string[]; explore: string }[] = [
  {
    title: "1. A place to write and save code",
    body: "You write code in an editor and save its history with Git, a version-control tool. GitHub stores your repositories online so you can share them and deploy from them.",
    picks: ["vscode", "git", "github"],
    explore: "/category/developer-tools?traits=beginner",
  },
  {
    title: "2. The part people see (frontend)",
    body: "The frontend is what runs in the browser: pages, buttons and forms. It is built with HTML, CSS and JavaScript, usually with a framework that organizes your pages into reusable components.",
    picks: ["mdn-web-docs", "nextjs", "astro", "tailwindcss"],
    explore: "/category/frontend?traits=beginner",
  },
  {
    title: "3. The brain and the memory (backend and database)",
    body: "The backend runs your business logic on a server, and the database remembers things — users, posts, orders. Backend platforms bundle both so you can start without managing servers.",
    picks: ["supabase", "convex", "firebase"],
    explore: "/category/backend?traits=beginner",
  },
  {
    title: "4. Knowing who's who (authentication)",
    body: "Authentication lets people sign up and sign in safely. Passwords, sessions and social login are easy to get wrong, so most apps use a proven provider or library.",
    picks: ["clerk", "better-auth", "supabase"],
    explore: "/category/authentication?traits=beginner",
  },
  {
    title: "5. Putting it online (deployment)",
    body: "Deployment publishes your app to the internet. Modern hosts build your app from GitHub automatically and give every change its own preview link.",
    picks: ["vercel", "netlify", "render"],
    explore: "/category/deployment?traits=beginner",
  },
  {
    title: "6. Knowing it works (testing and monitoring)",
    body: "Tests check your app does what you expect before you ship; monitoring tells you when something breaks for real users.",
    picks: ["playwright", "vitest", "sentry"],
    explore: "/category/testing-qa?traits=beginner",
  },
  {
    title: "Bonus: an AI pair programmer",
    body: "AI coding assistants explain code, write first drafts and fix errors. They are great teachers — but read and understand what they produce.",
    picks: ["github-copilot", "cursor", "claude-code"],
    explore: "/category/ai-agents?traits=beginner",
  },
];

const GLOSSARY: [string, string][] = [
  ["API", "A defined way for programs to talk to each other — for example, your app asking a payment service to charge a card."],
  ["Framework", "A structure for building apps that makes many decisions for you, such as how pages and routing work."],
  ["Library", "Reusable code you add to your project for one job, like formatting dates or drawing charts."],
  ["Open source", "Software whose code is public under a license that lets anyone use, change and share it."],
  ["Free tier", "A permanent free plan of a paid service, with usage limits."],
  ["Hosting", "The service that runs your app on the internet."],
  ["Repository", "A project folder tracked by Git, including its full history."],
  ["Environment variable", "A setting such as an API key, kept outside your code so secrets aren't committed."],
];

export default async function StartPage() {
  const tools = await getSlimTools();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  return (
    <FeaturePage href="/start" wide={false}>
      <div className="space-y-12">
        {STEPS.map((s) => (
          <section key={s.title} aria-labelledby={s.title} className="border-b border-line pb-12 last:border-0">
            <h2 id={s.title} className="font-display text-2xl font-bold">
              {s.title}
            </h2>
            <p className="mt-2 text-lg leading-relaxed text-muted">{s.body}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {s.picks
                .map((slug) => bySlug.get(slug))
                .filter((t) => t !== undefined)
                .map((t) => (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="panel flex items-center gap-3 p-4 transition hover:border-line-strong">
                      <ToolLogo name={t.name} logoUrl={t.logoUrl} accent={t.accent} size={40} />
                      <span className="min-w-0">
                        <span className="block font-semibold">{t.name}</span>
                        <span className="block truncate text-xs text-muted">
                          {t.tagline} · {PRICING_MODEL_LABEL[t.pricingModel]}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
            <Link href={s.explore} className="label mt-4 inline-flex items-center gap-1 text-[0.625rem] text-muted hover:text-text">
              More beginner-friendly options <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </section>
        ))}

        <section className="panel p-6 sm:p-8" aria-labelledby="next">
          <h2 id="next" className="font-display text-2xl font-bold">
            Ready for your first stack?
          </h2>
          <p className="mt-2 text-muted">The Stack Architect picks a beginner-friendly tool for every layer of the app you have in mind.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/stack-builder?beginner=1" className="btn btn-primary">
              Build my tech stack
            </Link>
            <Link href="/learn" className="btn btn-ghost">
              Learning paths
            </Link>
          </div>
        </section>

        <section aria-labelledby="glossary">
          <h2 id="glossary" className="font-display text-2xl font-bold">
            Glossary
          </h2>
          <dl className="mt-4 divide-y divide-line rounded-lg border border-line">
            {GLOSSARY.map(([term, def]) => (
              <div key={term} className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_1fr]">
                <dt className="font-semibold">{term}</dt>
                <dd className="text-muted">{def}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </FeaturePage>
  );
}
