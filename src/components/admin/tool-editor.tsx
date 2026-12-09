"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { refreshCatalog } from "@/app/admin/actions";
import {
  HOSTING_LABEL,
  KIND_LABEL,
  LICENSE_TYPE_LABEL,
  PRICING_MODEL_HELP,
  PRICING_MODEL_LABEL,
  type Hosting,
  type LicenseType,
  type PricingModel,
  type ToolKind,
} from "@/lib/utils";
import { ToolLogo } from "../tool-logo";

type FormState = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  officialUrl: string;
  docsUrl: string;
  githubUrl: string;
  categories: string[];
  pricingModel: PricingModel;
  pricingNote: string;
  pricingUrl: string;
  licenseType: LicenseType;
  license: string;
  licenseNote: string;
  repo: string;
  kind: ToolKind | "";
  hosting: Hosting | "";
  statusNote: string;
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  features: string;
  useCases: string;
  pros: string;
  cons: string;
  alternatives: string;
  tags: string;
  featured: boolean;
  status: "published" | "draft";
};

const EMPTY: FormState = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  officialUrl: "https://",
  docsUrl: "",
  githubUrl: "",
  categories: [],
  pricingModel: "freemium",
  pricingNote: "",
  pricingUrl: "",
  licenseType: "proprietary",
  license: "",
  licenseNote: "",
  repo: "",
  kind: "",
  hosting: "",
  statusNote: "",
  beginnerFriendly: false,
  aiPowered: false,
  bestFor: "",
  features: "",
  useCases: "",
  pros: "",
  cons: "",
  alternatives: "",
  tags: "",
  featured: false,
  status: "draft",
};

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const csv = (s: string) => s.split(",").map((l) => l.trim()).filter(Boolean);
const optional = (s: string) => s.trim() || undefined;

// The server derives the legacy pricing/openSource fields from these too; they
// are sent so older deployments of the API keep accepting the form.
function legacyPricing(model: PricingModel) {
  if (model === "free_forever") return "free" as const;
  if (model === "free_tier" || model === "freemium") return "freemium" as const;
  return "paid" as const;
}

export function ToolEditor({ id }: { id?: string }) {
  const existing = useQuery(api.admin.getTool, id ? { id: id as Id<"tools"> } : "skip");
  if (id && existing === undefined) {
    return (
      <div className="space-y-6" role="status" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading tool…</span>
        <div className="space-y-3" aria-hidden="true">
          <span className="skeleton block h-3 w-20" />
          <span className="skeleton block h-9 w-72 max-w-full" />
        </div>
        <div className="panel space-y-4 p-6" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <span className="skeleton block h-3 w-24" />
              <span className="skeleton block h-11 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (id && existing === null) return <p className="text-muted">Tool not found.</p>;
  const initial: FormState = existing
    ? {
        slug: existing.slug,
        name: existing.name,
        tagline: existing.tagline,
        description: existing.description,
        officialUrl: existing.officialUrl,
        docsUrl: existing.docsUrl ?? "",
        githubUrl: existing.githubUrl ?? "",
        categories: existing.categories,
        pricingModel:
          existing.pricingModel ?? (existing.pricing === "free" ? "free_forever" : existing.pricing === "freemium" ? "freemium" : "paid"),
        pricingNote: existing.pricingNote ?? "",
        pricingUrl: existing.pricingUrl ?? "",
        licenseType: existing.licenseType ?? (existing.openSource ? "open_source" : "unknown"),
        license: existing.license ?? "",
        licenseNote: existing.licenseNote ?? "",
        repo: existing.repo ?? "",
        kind: existing.kind ?? "",
        hosting: existing.hosting ?? "",
        statusNote: existing.statusNote ?? "",
        beginnerFriendly: existing.beginnerFriendly,
        aiPowered: existing.aiPowered,
        bestFor: existing.bestFor,
        features: existing.features.join("\n"),
        useCases: existing.useCases.join("\n"),
        pros: existing.pros.join("\n"),
        cons: existing.cons.join("\n"),
        alternatives: existing.alternatives.join(", "),
        tags: existing.tags.join(", "),
        featured: existing.featured,
        status: existing.status,
      }
    : EMPTY;
  // Keyed so the form re-initializes if a different tool is loaded.
  return <ToolForm key={id ?? "new"} id={id} initial={initial} logoUrl={existing?.logoUrl ?? null} />;
}

function ToolForm({ id, initial, logoUrl }: { id?: string; initial: FormState; logoUrl: string | null }) {
  const router = useRouter();
  const categories = useQuery(api.admin.listCategories);
  const save = useMutation(api.admin.saveTool);
  const getUploadUrl = useMutation(api.admin.generateLogoUploadUrl);
  const setLogo = useMutation(api.admin.setLogo);
  const [form, setForm] = useState<FormState>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoStatus, setLogoStatus] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const savedId = await save({
        id: id as Id<"tools"> | undefined,
        tool: {
          slug: form.slug,
          name: form.name,
          tagline: form.tagline,
          description: form.description,
          officialUrl: form.officialUrl,
          docsUrl: form.docsUrl || undefined,
          githubUrl: form.githubUrl || undefined,
          categories: form.categories,
          pricing: legacyPricing(form.pricingModel),
          openSource: form.licenseType === "open_source",
          pricingModel: form.pricingModel,
          pricingNote: optional(form.pricingNote),
          pricingUrl: optional(form.pricingUrl),
          licenseType: form.licenseType,
          license: optional(form.license),
          licenseNote: optional(form.licenseNote),
          repo: optional(form.repo),
          kind: form.kind || undefined,
          hosting: form.hosting || undefined,
          statusNote: optional(form.statusNote),
          beginnerFriendly: form.beginnerFriendly,
          aiPowered: form.aiPowered,
          bestFor: form.bestFor,
          features: lines(form.features),
          useCases: lines(form.useCases),
          pros: lines(form.pros),
          cons: lines(form.cons),
          alternatives: csv(form.alternatives),
          tags: csv(form.tags),
          featured: form.featured,
          status: form.status,
        },
      });
      await refreshCatalog();
      if (!id) router.push(`/admin/tools/${savedId}`);
      else setError(null);
      setLogoStatus("Saved.");
    } catch (err) {
      setError((err as { data?: { message?: string } }).data?.message ?? "Could not save the tool.");
    } finally {
      setSaving(false);
    }
  }

  async function onLogo(file: File | undefined) {
    if (!file || !id) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 512 * 1024) {
      setLogoStatus("Use a PNG, JPEG or WebP under 512 KB.");
      return;
    }
    setLogoStatus("Uploading…");
    try {
      const url = await getUploadUrl();
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      if (!res.ok) throw new Error("upload failed");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      await setLogo({ id: id as Id<"tools">, storageId });
      await refreshCatalog();
      setLogoStatus("Logo updated.");
    } catch (err) {
      setLogoStatus((err as { data?: { message?: string } }).data?.message ?? "Upload failed.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-terminal">Admin · {id ? "Edit tool" : "New tool"}</p>
          <h1 className="mt-2 font-display text-4xl font-bold">{form.name || "Untitled tool"}</h1>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => router.push("/admin")} className="btn btn-ghost">
            Back
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save tool"}
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded border border-coral/50 bg-coral/10 px-4 py-3 text-sm text-coral">
          {error}
        </p>
      ) : null}

      <Section title="Basics">
        <Field label="Name" id="name">
          <input id="name" className="field" value={form.name} onChange={(e) => set("name", e.target.value)} required maxLength={80} />
        </Field>
        <Field label="Slug (URL)" id="slug" hint="Lowercase letters, numbers and hyphens">
          <input id="slug" className="field" value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </Field>
        <Field label="Tagline" id="tagline" wide>
          <input id="tagline" className="field" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} required maxLength={140} />
        </Field>
        <Field label="Description" id="description" wide>
          <textarea id="description" className="field" rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} required maxLength={2000} />
        </Field>
        <Field label="Best for" id="bestFor" wide>
          <input id="bestFor" className="field" value={form.bestFor} onChange={(e) => set("bestFor", e.target.value)} required maxLength={140} />
        </Field>
      </Section>

      <Section title="Official links" note="Only https:// links are accepted. Changing the website marks the tool for review.">
        <Field label="Official website" id="officialUrl" wide>
          <input id="officialUrl" type="url" className="field" value={form.officialUrl} onChange={(e) => set("officialUrl", e.target.value)} required />
        </Field>
        <Field label="Documentation" id="docsUrl">
          <input id="docsUrl" type="url" className="field" value={form.docsUrl} onChange={(e) => set("docsUrl", e.target.value)} />
        </Field>
        <Field label="GitHub" id="githubUrl">
          <input id="githubUrl" type="url" className="field" value={form.githubUrl} onChange={(e) => set("githubUrl", e.target.value)} />
        </Field>
        <Field label="Repository (owner/name)" id="repo" hint="Used for live GitHub stats. Leave empty for closed-source tools.">
          <input
            id="repo"
            className="field"
            value={form.repo}
            onChange={(e) => set("repo", e.target.value.trim())}
            pattern="[A-Za-z0-9_.\-]+/[A-Za-z0-9_.\-]+"
            placeholder="vercel/next.js"
          />
        </Field>
        <Field label="Pricing page" id="pricingUrl">
          <input id="pricingUrl" type="url" className="field" value={form.pricingUrl} onChange={(e) => set("pricingUrl", e.target.value)} />
        </Field>
      </Section>

      <Section title="Pricing and license" note="Pricing and license are independent: an open-source tool can still sell a paid cloud plan.">
        <Field label="Pricing model" id="pricingModel" hint={PRICING_MODEL_HELP[form.pricingModel]}>
          <select
            id="pricingModel"
            className="field"
            value={form.pricingModel}
            onChange={(e) => set("pricingModel", e.target.value as PricingModel)}
          >
            {(Object.keys(PRICING_MODEL_LABEL) as PricingModel[]).map((p) => (
              <option key={p} value={p}>
                {PRICING_MODEL_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Pricing note" id="pricingNote" hint="e.g. what the free plan includes">
          <input id="pricingNote" className="field" value={form.pricingNote} onChange={(e) => set("pricingNote", e.target.value)} maxLength={200} />
        </Field>
        <Field label="License type" id="licenseType">
          <select id="licenseType" className="field" value={form.licenseType} onChange={(e) => set("licenseType", e.target.value as LicenseType)}>
            {(Object.keys(LICENSE_TYPE_LABEL) as LicenseType[]).map((l) => (
              <option key={l} value={l}>
                {LICENSE_TYPE_LABEL[l]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="License (SPDX id or name)" id="license" hint="e.g. MIT, Apache-2.0, FSL-1.1-Apache-2.0">
          <input id="license" className="field" value={form.license} onChange={(e) => set("license", e.target.value)} maxLength={80} />
        </Field>
        <Field label="License note" id="licenseNote" wide>
          <input id="licenseNote" className="field" value={form.licenseNote} onChange={(e) => set("licenseNote", e.target.value)} maxLength={200} />
        </Field>
        <Field label="Type" id="kind">
          <select id="kind" className="field" value={form.kind} onChange={(e) => set("kind", e.target.value as ToolKind | "")}>
            <option value="">Not set</option>
            {(Object.keys(KIND_LABEL) as ToolKind[]).map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Hosting" id="hosting">
          <select id="hosting" className="field" value={form.hosting} onChange={(e) => set("hosting", e.target.value as Hosting | "")}>
            <option value="">Not set</option>
            {(Object.keys(HOSTING_LABEL) as Hosting[]).map((h) => (
              <option key={h} value={h}>
                {HOSTING_LABEL[h]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status notice" id="statusNote" wide hint="Shown as a warning, e.g. “Repository archived; development moved to …”">
          <input id="statusNote" className="field" value={form.statusNote} onChange={(e) => set("statusNote", e.target.value)} maxLength={200} />
        </Field>
      </Section>

      <Section title="Classification">
        <fieldset className="sm:col-span-2">
          <legend className="label mb-3 text-muted">Categories (first checked = primary)</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {categories?.map((c) => (
              <label key={c._id} className="flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[var(--terminal)]"
                  checked={form.categories.includes(c.slug)}
                  onChange={(e) =>
                    set("categories", e.target.checked ? [...form.categories, c.slug] : form.categories.filter((s) => s !== c.slug))
                  }
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Status" id="status">
          <select id="status" className="field" value={form.status} onChange={(e) => set("status", e.target.value as FormState["status"])}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </Field>
        <div className="flex flex-wrap gap-6 sm:col-span-2">
          {(
            [
              ["beginnerFriendly", "Beginner friendly"],
              ["aiPowered", "AI powered"],
              ["featured", "Editor's pick"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2.5 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[var(--terminal)]" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
              {label}
            </label>
          ))}
        </div>
      </Section>

      <Section title="Details" note="One item per line.">
        <Field label="Main features" id="features">
          <textarea id="features" className="field" rows={5} value={form.features} onChange={(e) => set("features", e.target.value)} />
        </Field>
        <Field label="Use cases" id="useCases">
          <textarea id="useCases" className="field" rows={5} value={form.useCases} onChange={(e) => set("useCases", e.target.value)} />
        </Field>
        <Field label="Advantages" id="pros">
          <textarea id="pros" className="field" rows={4} value={form.pros} onChange={(e) => set("pros", e.target.value)} />
        </Field>
        <Field label="Limitations" id="cons">
          <textarea id="cons" className="field" rows={4} value={form.cons} onChange={(e) => set("cons", e.target.value)} />
        </Field>
        <Field label="Alternatives (tool slugs, comma-separated)" id="alternatives">
          <input id="alternatives" className="field" value={form.alternatives} onChange={(e) => set("alternatives", e.target.value)} />
        </Field>
        <Field label="Tags (comma-separated)" id="tags">
          <input id="tags" className="field" value={form.tags} onChange={(e) => set("tags", e.target.value)} />
        </Field>
      </Section>

      {id ? (
        <Section title="Logo" note="PNG, JPEG or WebP up to 512 KB. Without a logo, a monogram is shown.">
          <div className="flex items-center gap-5 sm:col-span-2">
            <ToolLogo name={form.name} logoUrl={logoUrl} accent="#3DF5A6" size={64} />
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => onLogo(e.target.files?.[0])} className="text-sm text-muted file:mr-4 file:rounded file:border file:border-line file:bg-surface-2 file:px-3 file:py-2 file:text-text" />
            {logoUrl ? (
              <button type="button" className="btn btn-danger h-9 text-[0.6875rem]" onClick={async () => { await setLogo({ id: id as Id<"tools">, storageId: null }); await refreshCatalog(); setLogoStatus("Logo removed."); }}>
                Remove
              </button>
            ) : null}
          </div>
        </Section>
      ) : null}

      <p role="status" aria-live="polite" className="text-sm text-terminal">
        {logoStatus}
      </p>
    </form>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="panel p-6">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {note ? <p className="mt-1 text-sm text-muted">{note}</p> : null}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({ label, id, hint, wide, children }: { label: string; id: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="label mb-2 block text-muted">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
