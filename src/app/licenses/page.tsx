import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FeaturePage } from "@/components/feature-page";
import { LicenseChecker } from "@/components/intel/license-checker";
import { COMMERCIAL_LABEL, FAMILY_HELP, FAMILY_LABEL, LICENSES, type LicenseFamily } from "@/data/licenses";
import { stackPresets } from "@/data/stacks";
import { getSlimTools } from "@/lib/catalog";
import { cn, formatDay, outboundHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "License Awareness",
  description:
    "What MIT, Apache-2.0, GPL, AGPL, BSL, FSL, SSPL and AI model licenses allow — and a checker that scans your stack for copyleft, source-available and non-commercial terms.",
  alternates: { canonical: "/licenses" },
};

const ORDER: LicenseFamily[] = ["permissive", "weak-copyleft", "strong-copyleft", "network-copyleft", "source-available", "model", "content"];

export default async function LicensesPage() {
  const tools = await getSlimTools();
  return (
    <FeaturePage
      href="/licenses"
      intro="Check the licenses across your stack, then read what each one allows. Summaries are based on the official license texts — general information, not legal advice."
    >
      <section aria-labelledby="checker">
        <h2 id="checker" className="sr-only">
          Stack license checker
        </h2>
        <Suspense fallback={<p className="label text-muted">Loading…</p>}>
          <LicenseChecker tools={tools} presets={stackPresets()} />
        </Suspense>
      </section>

      <section className="mt-16" aria-labelledby="guide">
        <h2 id="guide" className="font-display text-3xl font-bold">
          License guide
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{LICENSES.length} licenses used by tools in the catalog, grouped from most to least permissive.</p>
        <div className="mt-8 space-y-12">
          {ORDER.map((family) => {
            const list = LICENSES.filter((l) => l.family === family);
            if (!list.length) return null;
            return (
              <section key={family} aria-labelledby={`family-${family}`}>
                <h3 id={`family-${family}`} className="font-display text-xl font-bold">
                  {FAMILY_LABEL[family]}
                </h3>
                <p className="mt-1 text-muted">{FAMILY_HELP[family]}</p>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {list.map((l) => (
                    <li key={l.id} id={`license-${l.id}`} className="panel flex flex-col gap-3 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="font-semibold">{l.name}</p>
                        <span
                          className={cn(
                            "chip",
                            l.commercialUse === "allowed" && "border-emerald-200 bg-emerald-50 text-emerald-900",
                            l.commercialUse === "allowed-with-conditions" && "border-sky-200 bg-sky-50 text-sky-900",
                            l.commercialUse === "restricted" && "border-amber-200 bg-amber-50 text-amber-900",
                            l.commercialUse === "not-allowed" && "border-red-200 bg-red-50 text-red-900",
                          )}
                        >
                          {COMMERCIAL_LABEL[l.commercialUse]}
                        </span>
                      </div>
                      <p className="text-sm text-muted">{l.summary}</p>
                      {l.conditions.length ? (
                        <div>
                          <p className="label text-[0.625rem] text-muted">You must</p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                            {l.conditions.slice(0, 3).map((c) => (
                              <li key={c}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {l.restrictions.length ? (
                        <div>
                          <p className="label text-[0.625rem] text-muted">Restrictions</p>
                          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                            {l.restrictions.slice(0, 3).map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {l.changeDate ? <p className="text-sm text-muted">Converts: {l.changeDate}</p> : null}
                      <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 text-xs text-muted">
                        <span>{l.osiApproved ? "OSI approved" : "Not OSI approved"}</span>
                        {l.patentGrant ? <span>Explicit patent grant</span> : null}
                        <a href={outboundHref(l.textUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
                          Official text <ExternalLink size={10} aria-hidden="true" />
                        </a>
                        <span>checked {formatDay(Date.parse(l.verifiedAt))}</span>
                      </p>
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
