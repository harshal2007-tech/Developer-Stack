import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";
import { ToolEditor } from "@/components/admin/tool-editor";

export const metadata: Metadata = { title: "Admin · New tool", robots: { index: false, follow: false } };

export default function NewToolPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8">
      <AdminGate>
        <ToolEditor />
      </AdminGate>
    </div>
  );
}
