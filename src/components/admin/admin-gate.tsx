"use client";

import { useConvexAuth, useQuery } from "convex/react";
import type { ReactNode } from "react";
import { api } from "../../../convex/_generated/api";
import { AdminSignIn } from "./admin-signin";

/** Client-side gate for admin screens. Real authorization happens in Convex. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const isAdmin = useQuery(api.admin.isAdmin, isAuthenticated ? {} : "skip");

  if (isLoading || (isAuthenticated && isAdmin === undefined)) {
    return (
      <div className="panel max-w-xl space-y-4 p-8" role="status" aria-busy="true" aria-live="polite">
        <span className="sr-only">Checking access…</span>
        <span className="skeleton block h-3 w-20" aria-hidden="true" />
        <span className="skeleton block h-8 w-2/3" aria-hidden="true" />
        <span className="skeleton block h-3 w-full" aria-hidden="true" />
        <span className="skeleton block h-3 w-4/5" aria-hidden="true" />
      </div>
    );
  }
  if (!isAuthenticated) return <AdminSignIn />;
  if (!isAdmin) {
    return (
      <div className="panel max-w-xl p-8" data-testid="admin-denied">
        <p className="label text-coral">403 · Restricted</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Administrators only</h1>
        <p className="mt-3 text-muted">This account doesn&apos;t have access to the admin dashboard.</p>
      </div>
    );
  }
  return <>{children}</>;
}
