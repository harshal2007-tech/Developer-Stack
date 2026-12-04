import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata: Metadata = { title: "Admin · Categories", robots: { index: false, follow: false } };

export default function AdminCategoriesPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-8">
      <AdminGate>
        <CategoryManager />
      </AdminGate>
    </div>
  );
}
