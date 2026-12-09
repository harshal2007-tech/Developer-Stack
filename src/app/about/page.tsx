import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { getAllTools, getCategories } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "About",
  description: "Why Developer AI Stack exists, how tools are selected and verified, and how to suggest changes.",
  alternates: { canonical: "/about" },
});

const STEPS = ["Discover", "Choose", "Build", "Test", "Secure", "Deploy", "Monitor", "Maintain"];

export default async function AboutPage() {
  const [tools, categories] = await Promise.all([getAllTools(), getCategories()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
      <p className="label text-terminal">About</p>
      <h1 className="display-title mt-3 text-[2.8rem] leading-[0.9] sm:text-6xl">{SITE.tagline}</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted">
        AI coding tools make it easy to generate a frontend. Knowing which backend, database, auth provider, test runner, security scanner and host to pair it with is harder. Developer AI Stack is a curated, organized map of that ecosystem, so you spend less time researching and more time building.
      </p>

      <ol className="mt-10 flex flex-wrap gap-2" aria-label="Product philosophy">
        {STEPS.map((step, i) => (
          <li key={step} className="label flex items-center gap-2 rounded border border-line px-3 py-2">
            <span className="text-terminal">{String(i + 1).padStart(2, "0")}</span> {step}
          </li>
        ))}
      </ol>

      <section className="mt-14 space-y-4">
        <h2 className="font-display text-2xl font-bold">How tools are selected</h2>
        <p className="leading-relaxed text-muted">
          The index currently lists {tools.length} tools across {categories.length} categories. Each entry is chosen because it is actively maintained and genuinely useful for building, shipping or running software. A tool can appear in more than one category when it truly serves both — for example, Supabase is listed under Backend, Database and Authentication.
        </p>
        <h2 className="pt-6 font-display text-2xl font-bold">How entries are verified</h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted">
          <li>Every official website, documentation and GitHub link is checked automatically; links that break or redirect to a different domain are reviewed by hand.</li>
          <li>Descriptions are written in our own words from each product&apos;s official site and documentation.</li>
          <li>&ldquo;Open source&rdquo; is only shown for projects under an OSI-approved license. Source-available licenses such as BSL, FSL or SSPL are noted on the tool page instead.</li>
          <li>Pricing labels describe the pricing model (Free, Freemium, Paid), not exact prices, which change often. Always confirm on the vendor&apos;s pricing page.</li>
          <li>We never show invented popularity numbers. &ldquo;Popular tools&rdquo; are editor&rsquo;s picks, ranked from editorial judgement and live GitHub activity.</li>
        </ul>
        <h2 className="pt-6 font-display text-2xl font-bold">Independence</h2>
        <p className="leading-relaxed text-muted">
          Listings are not paid placements. Outbound links go directly to each tool&apos;s official website, and you never need an account here to visit them. Product names and logos are trademarks of their respective owners.
        </p>
      </section>

      <div className="mt-14 flex flex-wrap gap-3">
        <Link href="/explore" className="btn btn-primary">
          Explore tools
        </Link>
        <Link href="/stack-builder" className="btn btn-outline">
          Build my tech stack
        </Link>
      </div>
    </div>
  );
}
