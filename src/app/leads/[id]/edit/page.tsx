// ============================================================
// /leads/[id]/edit — Edit Lead Page
// ============================================================

"use client";

import { use } from "react";
import { useLead } from "@/hooks/use-leads";
import { LeadForm } from "@/components/leads/lead-form";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

function EditSkeleton() {
  return (
    <div className="mx-auto max-w-2xl p-6" aria-label="Loading edit form">
      <Skeleton className="mb-4 h-8 w-20" />
      <Card>
        <CardContent className="p-6 space-y-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function EditLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: lead, isLoading, isError, refetch } = useLead(id);

  if (isLoading) return <EditSkeleton />;

  if (isError || !lead) {
    return (
      <div className="p-6">
        <ErrorState
          title="Lead not found"
          message="The lead you're trying to edit doesn't exist."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return <LeadForm lead={lead} mode="edit" />;
}
