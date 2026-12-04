import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/admin-gate";
import { ToolEditor } from "@/components/admin/tool-editor";

export const metadata: Metadata = { title: "Admin · Edit tool", robots: { index: false, follow: false } };

export default function EditToolPage({ params }: PageProps<"/admin/tools/[id]">) {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8">
      <AdminGate>
        <Suspense fallback={<p className="label text-muted">Loading…</p>}>
          {params.then(({ id }) => (
            <ToolEditor id={id} />
          ))}
        </Suspense>
      </AdminGate>
    </div>
  );
}
