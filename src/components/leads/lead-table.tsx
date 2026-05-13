// ============================================================
// Lead Table (TanStack Table + TanStack Virtual)
// ============================================================
// Virtualized, sortable, filterable, selectable data table
// rendering 5000+ leads with smooth performance.
// ============================================================

"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type SortingState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Lead, LeadStatus } from "@/types/lead";
import { getLeadColumns } from "./lead-table-columns";
import { LeadTableToolbar } from "./lead-table-toolbar";
import { useLeads } from "@/hooks/use-leads";
import {
  useDeleteLead,
  useUpdateLeadStatus,
  useBulkDeleteLeads,
  useBulkUpdateStatus,
} from "@/hooks/use-lead-mutations";
import { useLeadFilters } from "@/hooks/use-lead-filters";
import { useDebounce } from "@/hooks/use-debounce";
import { useUIStore } from "@/store/ui-store";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SkeletonTable } from "@/components/shared/skeleton-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Users, SearchX } from "lucide-react";

const ROW_HEIGHT = 48;

export function LeadTable() {
  const router = useRouter();
  const { filters, setFilters, clearFilters, hasActiveFilters } =
    useLeadFilters();

  // Local search state for immediate UI feedback, debounced for API
  const [localSearch, setLocalSearch] = useState(filters.search ?? "");
  const debouncedSearch = useDebounce(localSearch, SEARCH_DEBOUNCE_MS);

  // Sync debounced search to URL params
  const searchParams = useMemo(
    () => ({ ...filters, search: debouncedSearch || undefined }),
    [filters, debouncedSearch]
  );

  // Update URL when debounced value changes
  useMemo(() => {
    if (debouncedSearch !== (filters.search ?? "")) {
      setFilters({ search: debouncedSearch || undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Queries
  const { data: leads = [], isLoading, isError, refetch } = useLeads(searchParams);

  // Mutations
  const deleteLeadMut = useDeleteLead();
  const updateStatusMut = useUpdateLeadStatus();
  const bulkDeleteMut = useBulkDeleteLeads();
  const bulkUpdateStatusMut = useBulkUpdateStatus();

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  // Table state
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // Column actions
  const columnActions = useMemo(
    () => ({
      onView: (lead: Lead) => router.push(`/leads/${lead.id}`),
      onEdit: (lead: Lead) => router.push(`/leads/${lead.id}/edit`),
      onDelete: (lead: Lead) => setDeleteTarget(lead),
      onStatusChange: (lead: Lead, status: LeadStatus) => {
        updateStatusMut.mutate({ id: lead.id, status });
      },
    }),
    [router, updateStatusMut]
  );

  const columns = useMemo(() => getLeadColumns(columnActions), [columnActions]);

  const table = useReactTable({
    data: leads,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getRowId: (row) => row.id,
    enableRowSelection: true,
  });

  const { rows } = table.getRowModel();

  // Virtualization
  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 20,
  });

  // Selection helpers
  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((k) => rowSelection[k]),
    [rowSelection]
  );
  const selectedStatuses = useMemo(
    () =>
      selectedIds
        .map((id) => leads.find((l) => l.id === id)?.status)
        .filter((s): s is LeadStatus => !!s),
    [selectedIds, leads]
  );

  // Bulk handlers
  const handleBulkDelete = useCallback(() => {
    bulkDeleteMut.mutate(selectedIds, {
      onSuccess: () => setRowSelection({}),
    });
  }, [selectedIds, bulkDeleteMut]);

  const handleBulkStatusChange = useCallback(
    (status: LeadStatus) => {
      bulkUpdateStatusMut.mutate(
        { ids: selectedIds, status },
        { onSuccess: () => setRowSelection({}) }
      );
    },
    [selectedIds, bulkUpdateStatusMut]
  );

  // Handle single delete
  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    deleteLeadMut.mutate(deleteTarget.id, {
      onSettled: () => setDeleteTarget(null),
    });
  }, [deleteTarget, deleteLeadMut]);

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6">
        <SkeletonTable rows={12} columns={6} />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="p-6">
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <>
      <LeadTableToolbar
        search={localSearch}
        onSearchChange={setLocalSearch}
        statusFilter={filters.status ?? []}
        onStatusFilterChange={(statuses) =>
          setFilters({ status: statuses.length > 0 ? statuses : undefined })
        }
        sort={filters.sort}
        onSortChange={(sort) => setFilters({ sort })}
        selectedCount={selectedIds.length}
        selectedStatuses={selectedStatuses}
        onBulkDelete={handleBulkDelete}
        onBulkStatusChange={handleBulkStatusChange}
        bulkDeleteLoading={bulkDeleteMut.isPending}
        bulkStatusLoading={bulkUpdateStatusMut.isPending}
        onClearFilters={() => {
          clearFilters();
          setLocalSearch("");
        }}
        hasActiveFilters={hasActiveFilters || localSearch.length > 0}
      />

      {/* Empty state */}
      {rows.length === 0 ? (
        hasActiveFilters || localSearch ? (
          <EmptyState
            icon={<SearchX className="h-8 w-8 text-muted-foreground" />}
            title="No leads found"
            description="Try adjusting your search or filter criteria."
            actionLabel="Clear Filters"
            onAction={() => {
              clearFilters();
              setLocalSearch("");
            }}
          />
        ) : (
          <EmptyState
            icon={<Users className="h-8 w-8 text-muted-foreground" />}
            title="No leads yet"
            description="Create your first lead to get started."
            actionLabel="Create Lead"
            onAction={() => router.push("/leads/new")}
          />
        )
      ) : (
        /* Virtualized Table */
        <div
          ref={parentRef}
          className="overflow-auto rounded-lg border"
          style={{ height: "calc(100vh - 240px)" }}
        >
          <table className="w-full" role="grid">
            <thead className="sticky top-0 z-10 bg-muted/50 backdrop-blur-sm">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="h-10 px-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                position: "relative",
              }}
            >
              {virtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index];
                return (
                  <tr
                    key={row.id}
                    data-index={virtualRow.index}
                    ref={(node) => virtualizer.measureElement(node)}
                    className={cn(
                      "border-b transition-colors hover:bg-muted/50",
                      row.getIsSelected() && "bg-primary/5"
                    )}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-3 py-2 text-sm"
                        style={{ width: cell.column.getSize() }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Results count */}
      {rows.length > 0 && (
        <div className="flex items-center justify-between px-1 pt-3 text-xs text-muted-foreground">
          <span>
            {selectedIds.length > 0
              ? `${selectedIds.length} of ${rows.length} selected`
              : `${rows.length} leads`}
          </span>
        </div>
      )}

      {/* Single Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Lead"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        loading={deleteLeadMut.isPending}
        variant="destructive"
      />
    </>
  );
}
