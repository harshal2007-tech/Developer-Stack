"use client";

import { ArrowUpRight, Globe } from "lucide-react";
import { useState } from "react";
import {
  DOMAIN_KIND_LABEL,
  DOMAIN_OFFERS,
  DOMAIN_OFFERS_REVIEWED,
  type DomainOfferKind,
} from "@/data/domain-offers";
import { cn, formatDay } from "@/lib/utils";

type Filter = "all" | DomainOfferKind;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All offers" },
  { value: "year", label: "1 year free" },
  { value: "free", label: "Always free" },
];

export function DomainOffers({ onShowRepositories }: { onShowRepositories: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const offers = filter === "all" ? DOMAIN_OFFERS : DOMAIN_OFFERS.filter((offer) => offer.kind === filter);

  return (
    <section className="mt-8" aria-labelledby="domain-offers-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="label flex items-center gap-2 text-muted">
            <Globe size={13} aria-hidden="true" /> Open Source / Domains
          </p>
          <h2 id="domain-offers-title" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Free domains, while they last.
          </h2>
          <p className="mt-2 max-w-xl text-muted">
            Verified one-year student offers and community subdomains. Every claim link goes to the provider&apos;s
            official page, so you can check the current terms before registering.
          </p>
        </div>
        <button type="button" onClick={onShowRepositories} className="btn btn-ghost h-9 text-[0.6875rem]">
          ← Back to repositories
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter domain offers">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                filter === item.value
                  ? "border-text bg-text text-ink"
                  : "border-line bg-surface text-muted hover:border-line-strong hover:text-text",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="label text-muted" aria-live="polite">
          {offers.length} {offers.length === 1 ? "offer" : "offers"}
        </p>
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {offers.map((offer) => (
          <li key={offer.id}>
            <article className="panel relative flex h-full flex-col overflow-hidden p-5">
              <span className="rainbow-line absolute inset-x-0 top-0 opacity-60" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <span
                  className="accent-tile h-10 w-10 rounded-lg"
                  style={{ ["--accent" as string]: offer.accent }}
                  aria-hidden="true"
                >
                  <Globe size={18} />
                </span>
                <span className={cn("chip", offer.kind === "year" ? "note-warn" : "note-ok")}>
                  {DOMAIN_KIND_LABEL[offer.kind]}
                </span>
              </div>

              <h3 className="mt-4 font-display text-xl font-bold">{offer.name}</h3>
              <p className="mt-1 text-sm font-semibold text-terminal">{offer.offer}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{offer.description}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">{offer.terms}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {offer.tags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                <a
                  href={offer.claimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary h-9 px-3 text-[0.625rem]"
                >
                  Claim offer <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                {offer.repoUrl ? (
                  <a
                    href={offer.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost h-9 px-3 text-[0.625rem]"
                  >
                    Repository
                  </a>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>

      <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">
        Reviewed {formatDay(Date.parse(DOMAIN_OFFERS_REVIEWED))}. Offers and eligibility change; confirm the current
        terms on the provider&apos;s site before registering. A free domain does not include hosting, DNS or renewal
        after the offer period.
      </p>
    </section>
  );
}
