import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import Link from "next/link";
import { FeaturePage } from "@/components/feature-page";
import { ApiPlayground } from "@/components/intel/api-playground";
import { ToolLogo } from "@/components/tool-logo";
import { API_GROUPS } from "@/data/apis";
import { getSlimTools } from "@/lib/catalog";
import { PRICING_MODEL_LABEL } from "@/lib/utils";

export const metadata: Metadata = socialMetadata({
  title: "API Discovery",
  description: "API clients, mocking tools, specs and gateways from the catalog — plus a browser-side playground to try public HTTP APIs such as GitHub, npm and OSV.",
  alternates: { canonical: "/apis" },
});

export default async function ApisPage() {
  const tools = await getSlimTools();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  return (
    <FeaturePage href="/apis">
      <section aria-labelledby="playground">
        <h2 id="playground" className="font-display text-2xl font-bold">
          API playground
        </h2>
        <p className="mt-1 max-w-3xl text-muted">Try real requests against well-known public APIs that need no key. Pick an example, edit it, and send.</p>
        <div className="mt-6">
          <ApiPlayground />
        </div>
      </section>

      <section className="mt-16" aria-labelledby="discover">
        <h2 id="discover" className="font-display text-2xl font-bold">
          Tools for working with APIs
        </h2>
        <div className="mt-6 space-y-10">
          {API_GROUPS.map((g) => {
            const list = g.slugs.map((s) => bySlug.get(s)).filter((t) => t !== undefined);
            if (!list.length) return null;
            return (
              <section key={g.title} aria-label={g.title}>
                <h3 className="font-display text-lg font-bold">{g.title}</h3>
                <p className="text-sm text-muted">{g.blurb}</p>
                <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((t) => (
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
              </section>
            );
          })}
        </div>
      </section>
    </FeaturePage>
  );
}
