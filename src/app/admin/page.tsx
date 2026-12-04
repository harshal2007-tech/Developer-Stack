import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminGate } from "@/components/admin/admin-gate";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 xl:px-12">
      <AdminGate>
        <AdminDashboard />
      </AdminGate>
    </div>
  );
}
