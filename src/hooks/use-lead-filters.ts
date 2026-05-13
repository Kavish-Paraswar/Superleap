// ============================================================
// URL Filter Sync Hook
// ============================================================
// Syncs search, status filter, and sort state with URL params
// so filters are shareable and survive page refresh.
// ============================================================

"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";
import { LeadStatus, type LeadFilterParams, type LeadSortOption } from "@/types/lead";

export function useLeadFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters: LeadFilterParams = useMemo(() => {
    const search = searchParams.get("search") || undefined;
    const statusRaw = searchParams.get("status");
    const sort = (searchParams.get("sort") as LeadSortOption) || undefined;

    const status = statusRaw
      ? (statusRaw
          .split(",")
          .filter((s) =>
            Object.values(LeadStatus).includes(s as LeadStatus)
          ) as LeadStatus[])
      : undefined;

    return { search, status, sort };
  }, [searchParams]);

  const setFilters = useCallback(
    (updates: Partial<LeadFilterParams>) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.search !== undefined) {
        if (updates.search) {
          params.set("search", updates.search);
        } else {
          params.delete("search");
        }
      }

      if (updates.status !== undefined) {
        if (updates.status && updates.status.length > 0) {
          params.set("status", updates.status.join(","));
        } else {
          params.delete("status");
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort) {
          params.set("sort", updates.sort);
        } else {
          params.delete("sort");
        }
      }

      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  const clearFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  const hasActiveFilters = useMemo(
    () => !!filters.search || (!!filters.status && filters.status.length > 0),
    [filters]
  );

  return { filters, setFilters, clearFilters, hasActiveFilters };
}
