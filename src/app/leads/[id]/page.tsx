// ============================================================
// /leads/[id] — Lead Detail Page
// ============================================================

"use client";

import { use } from "react";
import { useLead } from "@/hooks/use-leads";
import { LeadDetailCard } from "@/components/leads/lead-detail-card";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl p-6" aria-label="Loading lead details">
      <Skeleton className="mb-6 h-8 w-32" />
      <Card>
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
          <div className="grid gap-6 sm:grid-cols-2 pt-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: lead, isLoading, isError, refetch } = useLead(id);

  if (isLoading) return <DetailSkeleton />;

  if (isError || !lead) {
    return (
      <div className="p-6">
        <ErrorState
          title="Lead not found"
          message="The lead you're looking for doesn't exist or was deleted."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return <LeadDetailCard lead={lead} />;
}
