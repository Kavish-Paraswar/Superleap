// ============================================================
// /leads — Lead List Page
// ============================================================

"use client";

import { Suspense } from "react";
import { LeadTable } from "@/components/leads/lead-table";
import { SkeletonTable } from "@/components/shared/skeleton-table";

function LeadListContent() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage and track all your sales leads in one place.
        </p>
      </div>
      <LeadTable />
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <SkeletonTable rows={12} columns={6} />
        </div>
      }
    >
      <LeadListContent />
    </Suspense>
  );
}
