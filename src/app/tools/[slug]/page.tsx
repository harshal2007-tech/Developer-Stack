import { ArrowUpRight, BookOpen, Check, GitBranch, Minus, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookmarkButton } from "@/components/bookmark-button";
import { RecordView } from "@/components/record-view";
import { ToolCard, categoryMeta } from "@/components/tool-card";
import { ToolLogo } from "@/components/tool-logo";
import { getCategories, getSlugs, getTool } from "@/lib/catalog";
import { PRICING_LABEL, SITE, displayHost, formatDate, outboundHref } from "@/lib/utils";

export async function generateStaticParams() {
  const { tools } = await getSlugs();
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const tool = await getTool(slug);
  if (!tool) return { title: "Tool not found" };
  const title = `${tool.name} — ${tool.tagline}`;
  return {
    title,
    description: tool.description.slice(0, 300),
    alternates: { canonical: `/tools/${slug}` },
    openGraph: { title, description: tool.tagline, url: `/tools/${slug}`, type: "article" },
  };
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const [tool, categories] = await Promise.all([getTool(slug), getCategories()]);
  if (!tool) notFound();

  const meta = categoryMeta(categories);
  const primary = tool.categoryDetails[0];
  const accent = primary?.accent ?? "#8B6CFF";

  // Structured data for search engines. "<" is escaped so content can't close the script tag.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    applicationCategory: "DeveloperApplication",
    url: tool.officialUrl,
    offers: tool.pricing === "paid" ? undefined : { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isAccessibleForFree: tool.pricing !== "paid",
    mainEntityOfPage: `${SITE.url}/tools/${tool.slug}`,
  }).replace(/</g, "\\u003c");

  const facts: { label: string; value: React.ReactNode }[] = [
    {
      label: "Category",
      value: (
        <span className="flex flex-wrap gap-x-2">
          {tool.categoryDetails.map((c, i) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="underline-offset-2 hover:underline">
              {c.name}
              {i < tool.categoryDetails.length - 1 ? "," : ""}
            </Link>
          ))}
        </span>
      ),
    },
    { label: "Pricing", value: PRICING_LABEL[tool.pricing] },
    { label: "Open source", value: tool.openSource ? "Yes" : "No" },
    { label: "Beginner friendly", value: tool.beginnerFriendly ? "Yes" : "Not especially" },
    { label: "Best for", value: tool.bestFor },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <RecordView toolId={tool.id} />

      <section style={{ background: accent }} className="text-[#0b0b10]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-8 lg:flex-row lg:items-center xl:px-12">
          <ToolLogo name={tool.name} logoUrl={tool.logoUrl} accent={accent} size={96} className="rounded-lg" />
          <div className="flex-1">
            <nav aria-label="Breadcrumb" className="label text-[#0b0b10]/80">
              <Link href="/explore" className="hover:underline">Tools</Link> /{" "}
              {primary ? (
                <Link href={`/category/${primary.slug}`} className="hover:underline">
                  {primary.name}
                </Link>
              ) : null}{" "}
              / <span>{tool.name}</span>
            </nav>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-6xl">{tool.name}</h1>
            <p className="mt-3 max-w-2xl text-lg">{tool.tagline}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-72">
            <a
              href={outboundHref(tool.officialUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-[52px] bg-[#0b0b10] text-[#f5f4f8] shadow-[5px_5px_0_var(--primary)] hover:-translate-x-px hover:-translate-y-px"
              data-testid="visit-official"
            >
              Visit official website <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <p className="text-center text-xs text-[#0b0b10]/75">Opens {displayHost(tool.officialUrl)} in a new tab</p>
            <BookmarkButton
              toolId={tool.id}
              toolName={tool.name}
              variant="full"
              className="border-[#0b0b10] text-[#0b0b10] hover:bg-[#0b0b10]/10"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-12 sm:px-8 lg:grid-cols-[1fr_360px] xl:px-12">
        <div className="space-y-12">
          <section>
            <p className="label text-terminal">[ Overview ]</p>
            <p className="mt-4 text-lg leading-relaxed text-muted">{tool.description}</p>
          </section>

          <div className="grid gap-10 md:grid-cols-2">
            <ListBlock eyebrow="[ Features ]" title="Main features" items={tool.features} color="var(--terminal)" />
            <ListBlock eyebrow="[ Use cases ]" title="What it's used for" items={tool.useCases} color="var(--sky)" />
            <ListBlock eyebrow="[ + ]" title="Advantages" items={tool.pros} color="var(--terminal)" icon="check" />
            <ListBlock eyebrow="[ − ]" title="Limitations" items={tool.cons} color="var(--coral)" icon="minus" />
          </div>

          {tool.alternatives.length ? (
            <section aria-labelledby="alt-heading">
              <p className="label text-terminal">[ Compare ]</p>
              <h2 id="alt-heading" className="mt-2 font-display text-3xl font-bold">
                Alternatives to {tool.name}
              </h2>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {tool.alternatives.map((t) => (
                  <li key={t.id}>
                    <ToolCard tool={t} categories={meta} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="paper-card overflow-hidden" style={{ ["--accent" as string]: accent }}>
            <dl>
              {facts.map((f) => (
                <div key={f.label} className="border-b border-paper-line px-5 py-3.5">
                  <dt className="label text-[0.625rem] text-paper-muted">{f.label}</dt>
                  <dd className="mt-1 text-[0.9375rem] font-semibold text-paper-ink">{f.value}</dd>
                </div>
              ))}
              <div className="px-5 py-3.5">
                <dt className="label flex items-center gap-1.5 text-[0.625rem] text-paper-muted">
                  <ShieldCheck size={12} aria-hidden="true" />
                  {tool.verificationStatus === "verified" ? "Links verified" : "Pending review"}
                </dt>
                <dd className="mt-1 text-[0.9375rem] font-semibold text-paper-ink">{formatDate(tool.lastVerifiedAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="panel space-y-2 p-4">
            <p className="label mb-2 text-muted">Official resources</p>
            <ResourceLink href={tool.officialUrl} icon={<ArrowUpRight size={15} />} label="Website" />
            {tool.docsUrl ? <ResourceLink href={tool.docsUrl} icon={<BookOpen size={15} />} label="Documentation" /> : null}
            {tool.githubUrl ? <ResourceLink href={tool.githubUrl} icon={<GitBranch size={15} />} label="GitHub" /> : null}
          </div>

          {tool.tags.length ? (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {tool.tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/explore?q=${encodeURIComponent(tag)}`} className="label rounded border border-line px-2 py-1 text-muted hover:text-text">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </aside>
      </div>

      {tool.related.length ? (
        <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-8 xl:px-12" aria-labelledby="related-heading">
          <p className="label text-terminal">[ More in {primary?.name} ]</p>
          <h2 id="related-heading" className="mt-2 font-display text-3xl font-bold">
            Related tools
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tool.related.map((t) => (
              <li key={t.id}>
                <ToolCard tool={t} categories={meta} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function ListBlock({
  eyebrow,
  title,
  items,
  color,
  icon,
}: {
  eyebrow: string;
  title: string;
  items: string[];
  color: string;
  icon?: "check" | "minus";
}) {
  if (!items.length) return null;
  return (
    <section>
      <p className="label" style={{ color }}>
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[0.9375rem]">
            {icon === "check" ? (
              <Check size={16} className="mt-0.5 shrink-0" style={{ color }} aria-hidden="true" />
            ) : icon === "minus" ? (
              <Minus size={16} className="mt-0.5 shrink-0" style={{ color }} aria-hidden="true" />
            ) : (
              <span className="mt-2 h-2 w-2 shrink-0" style={{ background: color }} aria-hidden="true" />
            )}
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ResourceLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a
      href={outboundHref(href)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded px-3 py-2.5 text-sm hover:bg-surface-2"
    >
      <span className="flex items-center gap-3">
        <span className="text-muted" aria-hidden="true">
          {icon}
        </span>
        {label}
      </span>
      <span className="truncate pl-3 text-xs text-muted">{displayHost(href)}</span>
    </a>
  );
}
