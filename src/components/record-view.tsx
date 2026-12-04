"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

/** Records a visit to a tool page in the signed-in user's history. */
export function RecordView({ toolId }: { toolId: string }) {
  const { isAuthenticated } = useConvexAuth();
  const record = useMutation(api.library.recordView);
  useEffect(() => {
    if (!isAuthenticated) return;
    record({ toolId: toolId as Id<"tools"> }).catch(() => {
      // History is best-effort; a failed write shouldn't disturb the page.
    });
  }, [isAuthenticated, record, toolId]);
  return null;
}
