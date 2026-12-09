"use client";

import { useMutation, useQuery } from "convex/react";
import { CircleCheck, Pencil, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { refreshCatalog } from "@/app/admin/actions";
import { TableSkeleton } from "@/components/skeletons";
import { LICENSE_TYPE_LABEL, PRICING_LABEL, PRICING_MODEL_LABEL, cn, formatDate } from "@/lib/utils";

export function AdminDashboard() {
  const tools = useQuery(api.admin.listTools);
  const setFlags = useMutation(api.admin.setFlags);
  const remove = useMutation(api.admin.deleteTool);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft" | "needs_review">("all");
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!tools) return [];
    const term = q.toLowerCase().trim();
    return tools.filter((t) => {
      if (term && !t.name.toLowerCase().includes(term) && !t.slug.includes(term)) return false;
      if (status === "published" || status === "draft") return t.status === status;
      if (status === "needs_review") return t.verificationStatus === "needs_review";
      return true;
    });
  }, [tools, q, status]);

  async function run(action: () => Promise<unknown>, message: string) {
    try {
      await action();
      await refreshCatalog();
      setNotice(message);
    } catch (err) {
      setNotice((err as { data?: { message?: string } }).data?.message ?? "Action failed.");
    }
    setTimeout(() => setNotice(null), 2500);
  }

  if (tools === undefined) {
    return (
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4" aria-hidden="true">
          <div className="space-y-2">
            <span className="skeleton block h-3 w-14" />
            <span className="skeleton block h-9 w-64 max-w-full" />
          </div>
          <div className="flex gap-3">
            <span className="skeleton h-11 w-28" />
            <span className="skeleton h-11 w-28" />
          </div>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="panel h-16" />
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row" aria-hidden="true">
          <span className="skeleton h-11 flex-1" />
          <span className="skeleton h-11 sm:w-56" />
        </div>
        <div className="mt-8">
          <TableSkeleton rows={8} columns={5} />
        </div>
      </div>
    );
  }

  const stats = {
    total: tools.length,
    published: tools.filter((t) => t.status === "published").length,
    review: tools.filter((t) => t.verificationStatus === "needs_review").length,
    featured: tools.filter((t) => t.featured).length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-terminal">Admin</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Catalog dashboard</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/categories" className="btn btn-ghost">
            Categories
          </Link>
          <Link href="/admin/tools/new" className="btn btn-primary">
            <Plus size={15} aria-hidden="true" /> Add tool
          </Link>
        </div>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Total tools", stats.total],
          ["Published", stats.published],
          ["Needs review", stats.review],
          ["Featured", stats.featured],
        ].map(([label, value]) => (
          <li key={label} className="panel flex items-center justify-between p-4">
            <span className="label text-muted">{label}</span>
            <span className="font-display text-2xl font-bold">{value}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or slug" className="field" aria-label="Search catalog" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="field sm:w-56" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="needs_review">Needs review</option>
        </select>
      </div>

      <p role="status" aria-live="polite" className="mt-3 h-5 text-sm text-terminal">
        {notice}
      </p>

      <div className="panel mt-2 overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="label border-b border-line text-muted">
            <tr>
              <th className="px-4 py-3 font-normal">Tool</th>
              <th className="px-4 py-3 font-normal">Categories</th>
              <th className="px-4 py-3 font-normal">Pricing · License</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Verified</th>
              <th className="px-4 py-3 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/tools/${t.slug}`} className="font-semibold hover:underline">
                    {t.name}
                  </Link>
                  <p className="label text-[0.625rem] text-muted">{t.slug}</p>
                </td>
                <td className="px-4 py-3 text-muted">{t.categories.join(", ")}</td>
                <td className="px-4 py-3">
                  {t.pricingModel ? PRICING_MODEL_LABEL[t.pricingModel] : PRICING_LABEL[t.pricing]}
                  <p className="text-xs text-muted">{t.licenseType ? LICENSE_TYPE_LABEL[t.licenseType] : "License not set"}</p>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      run(
                        () => setFlags({ id: t.id as Id<"tools">, status: t.status === "published" ? "draft" : "published" }),
                        t.status === "published" ? `${t.name} unpublished` : `${t.name} published`,
                      )
                    }
                    className={cn("label rounded px-2 py-1", t.status === "published" ? "bg-terminal/15 text-terminal" : "bg-line text-muted")}
                  >
                    {t.status}
                  </button>
                </td>
                <td className="px-4 py-3">
                  {t.verificationStatus === "verified" ? (
                    <span className="text-muted">{formatDate(t.lastVerifiedAt)}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => run(() => setFlags({ id: t.id as Id<"tools">, verificationStatus: "verified" }), `${t.name} marked verified`)}
                      className="label flex items-center gap-1 text-amber"
                    >
                      <CircleCheck size={13} aria-hidden="true" /> Verify
                    </button>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <IconButton
                      label={t.featured ? `Unfeature ${t.name}` : `Feature ${t.name}`}
                      onClick={() => run(() => setFlags({ id: t.id as Id<"tools">, featured: !t.featured }), t.featured ? "Removed from picks" : "Added to editor's picks")}
                      active={t.featured}
                    >
                      <Star size={15} fill={t.featured ? "currentColor" : "none"} />
                    </IconButton>
                    <Link href={`/admin/tools/${t.id}`} className="flex h-8 w-8 items-center justify-center rounded hover:bg-surface-2" aria-label={`Edit ${t.name}`}>
                      <Pencil size={15} />
                    </Link>
                    <IconButton
                      label={`Delete ${t.name}`}
                      onClick={() => {
                        if (window.confirm(`Delete ${t.name}? This also removes it from users' bookmarks and history.`)) {
                          run(() => remove({ id: t.id as Id<"tools"> }), `${t.name} deleted`);
                        }
                      }}
                      danger
                    >
                      <Trash2 size={15} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <p className="p-6 text-center text-muted">No tools match.</p> : null}
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
  active,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn("flex h-8 w-8 items-center justify-center rounded hover:bg-surface-2", active && "text-amber", danger && "text-coral")}
    >
      {children}
    </button>
  );
}
