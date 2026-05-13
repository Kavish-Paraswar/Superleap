// ============================================================
// Lead Query Hooks
// ============================================================
// Thin wrappers around TanStack Query that call the service
// layer. Components use these hooks — never the service directly.
// ============================================================

import { useQuery } from "@tanstack/react-query";
import { leadKeys } from "@/lib/query-client";
import { getLeads, getLead } from "@/services/lead-service";
import type { LeadFilterParams } from "@/types/lead";

export function useLeads(params: LeadFilterParams = {}) {
  return useQuery({
    queryKey: leadKeys.list(params as Record<string, unknown>),
    queryFn: () => getLeads(params),
  });
}

export function useLead(id: string) {
  return useQuery({
    queryKey: leadKeys.detail(id),
    queryFn: () => getLead(id),
    enabled: !!id,
  });
}
