"use client";

import { useMutation, useQuery } from "convex/react";
import { useState, type FormEvent } from "react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { refreshCatalog } from "@/app/admin/actions";
import { TableSkeleton } from "../skeletons";
import { CategoryIcon } from "../icons";

type CategoryForm = Omit<Doc<"categories">, "_id" | "_creationTime">;
const BLANK: CategoryForm = { slug: "", name: "", shortName: "", description: "", intro: "", icon: "layout-template", accent: "#94A3B8", order: 99 };

export function CategoryManager() {
  const categories = useQuery(api.admin.listCategories);
  const save = useMutation(api.admin.saveCategory);
  const [editing, setEditing] = useState<{ id?: Id<"categories">; form: CategoryForm } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await save({ id: editing.id, category: { ...editing.form, order: Number(editing.form.order) } });
      await refreshCatalog();
      setEditing(null);
    } catch (err) {
      setError((err as { data?: { message?: string } }).data?.message ?? "Could not save the category.");
    }
  }

  if (categories === undefined) return <TableSkeleton rows={6} columns={3} />;

  const set = (key: keyof CategoryForm, value: string) =>
    setEditing((cur) => (cur ? { ...cur, form: { ...cur.form, [key]: key === "order" ? Number(value) : value } } : cur));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-terminal">Admin</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Categories</h1>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ form: BLANK })}>
          Add category
        </button>
      </div>

      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {categories.map((c) => (
          <li key={c._id} className="panel flex items-center gap-4 p-4">
            <span style={{ color: c.accent }}>
              <CategoryIcon name={c.icon} />
            </span>
            <div className="flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="label text-[0.625rem] text-muted">
                {c.slug} · order {c.order}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost h-9 text-[0.6875rem]"
              onClick={() => {
                const { _id, _creationTime, ...form } = c;
                void _creationTime;
                setEditing({ id: _id, form });
              }}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>

      {editing ? (
        <form onSubmit={onSubmit} className="panel mt-8 grid gap-5 p-6 sm:grid-cols-2" aria-label="Category form">
          <h2 className="font-display text-xl font-bold sm:col-span-2">{editing.id ? `Edit ${editing.form.name}` : "New category"}</h2>
          {(
            [
              ["name", "Name"],
              ["shortName", "Short name"],
              ["slug", "Slug"],
              ["icon", "Lucide icon name"],
              ["accent", "Accent colour (#RRGGBB)"],
              ["order", "Order"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`cat-${key}`} className="label mb-2 block text-muted">
                {label}
              </label>
              <input id={`cat-${key}`} className="field" value={String(editing.form[key])} onChange={(e) => set(key, e.target.value)} required />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="cat-description" className="label mb-2 block text-muted">
              Short description
            </label>
            <input id="cat-description" className="field" value={editing.form.description} onChange={(e) => set("description", e.target.value)} required maxLength={160} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cat-intro" className="label mb-2 block text-muted">
              Page introduction
            </label>
            <textarea id="cat-intro" className="field" rows={3} value={editing.form.intro} onChange={(e) => set("intro", e.target.value)} required maxLength={600} />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-coral sm:col-span-2">
              {error}
            </p>
          ) : null}
          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" className="btn btn-primary">
              Save category
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
