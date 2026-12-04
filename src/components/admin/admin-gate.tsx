"use client";

import { useConvexAuth, useQuery } from "convex/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { api } from "../../../convex/_generated/api";

/** Client-side gate for admin screens. Real authorization happens in Convex. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const isAdmin = useQuery(api.admin.isAdmin, isAuthenticated ? {} : "skip");
  if (isLoading || (isAuthenticated && isAdmin === undefined)) {
    return <p className="label animate-pulse text-muted">Checking access…</p>;
  }
  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="panel max-w-xl p-8" data-testid="admin-denied">
        <p className="label text-coral">403 · Restricted</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Administrators only</h1>
        <p className="mt-3 text-muted">Your account doesn&apos;t have access to the admin dashboard.</p>
        <Link href="/" className="btn btn-outline mt-6">
          Back home
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
