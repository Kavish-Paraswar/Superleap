// ============================================================
// Lead Table Toolbar
// ============================================================
// Search, filters, sort, and bulk actions bar.
// ============================================================

"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Filter,
  Plus,
  Trash2,
  ArrowRight,
  X,
} from "lucide-react";
import { LeadStatus, type LeadSortOption } from "@/types/lead";
import { STATUS_CONFIG, SORT_OPTIONS } from "@/lib/constants";
import { getCommonTransitions } from "@/lib/transitions";
import { useDebounce } from "@/hooks/use-debounce";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

interface LeadTableToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: LeadStatus[];
  onStatusFilterChange: (statuses: LeadStatus[]) => void;
  sort: LeadSortOption | undefined;
  onSortChange: (sort: LeadSortOption | undefined) => void;
  // Bulk actions
  selectedCount: number;
  selectedStatuses: LeadStatus[];
  onBulkDelete: () => void;
  onBulkStatusChange: (status: LeadStatus) => void;
  bulkDeleteLoading?: boolean;
  bulkStatusLoading?: boolean;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function LeadTableToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
  selectedCount,
  selectedStatuses,
  onBulkDelete,
  onBulkStatusChange,
  bulkDeleteLoading = false,
  onClearFilters,
  hasActiveFilters,
}: LeadTableToolbarProps) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const allStatuses = Object.values(LeadStatus);

  const toggleStatus = useCallback(
    (status: LeadStatus) => {
      const updated = statusFilter.includes(status)
        ? statusFilter.filter((s) => s !== status)
        : [...statusFilter, status];
      onStatusFilterChange(updated);
    },
    [statusFilter, onStatusFilterChange]
  );

  const commonTransitions = useMemo(
    () => getCommonTransitions(selectedStatuses),
    [selectedStatuses]
  );

  const hasBulkSelection = selectedCount > 0;

  return (
    <>
      <div className="flex flex-col gap-3 px-1 pb-4">
        {/* Row 1: Search + Filters + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9"
              aria-label="Search leads"
            />
          </div>

          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                <Filter className="h-3.5 w-3.5" />
                Status
                {statusFilter.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 rounded-full px-1.5 text-xs"
                  >
                    {statusFilter.length}
                  </Badge>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allStatuses.map((status) => (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={statusFilter.includes(status)}
                  onCheckedChange={() => toggleStatus(status)}
                >
                  <span
                    className={`mr-2 h-2 w-2 rounded-full ${STATUS_CONFIG[status].dotClass}`}
                    aria-hidden="true"
                  />
                  {STATUS_CONFIG[status].label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Sort */}
          <Select
            value={sort ?? "none"}
            onValueChange={(v) =>
              onSortChange(v === "none" ? undefined : (v as LeadSortOption))
            }
          >
            <SelectTrigger className="w-[180px] h-9" aria-label="Sort leads">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Default Order</SelectItem>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-9 text-muted-foreground"
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Clear
            </Button>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* New Lead */}
          <Button
            size="sm"
            className="h-9"
            onClick={() => router.push("/leads/new")}
          >
            <Plus className="mr-2 h-3.5 w-3.5" />
            New Lead
          </Button>
        </div>

        {/* Row 2: Bulk Actions Bar */}
        {hasBulkSelection && (
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 border px-3 py-2">
            <span className="text-sm font-medium">
              {selectedCount} selected
            </span>
            <div className="h-4 w-px bg-border" />

            {/* Bulk Status Change */}
            {commonTransitions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-input bg-background px-2 text-xs font-medium shadow-xs hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                    <ArrowRight className="h-3 w-3" />
                    Change Status
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {commonTransitions.map((status) => (
                    <DropdownMenuCheckboxItem
                      key={status}
                      checked={false}
                      onCheckedChange={() => onBulkStatusChange(status)}
                    >
                      <span
                        className={`mr-2 h-2 w-2 rounded-full ${STATUS_CONFIG[status].dotClass}`}
                        aria-hidden="true"
                      />
                      {STATUS_CONFIG[status].label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Bulk Delete */}
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs text-destructive hover:text-destructive"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="mr-1 h-3 w-3" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Bulk Delete Confirmation */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Selected Leads"
        description={`Are you sure you want to delete ${selectedCount} lead(s)? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => {
          onBulkDelete();
          setShowDeleteConfirm(false);
        }}
        loading={bulkDeleteLoading}
        variant="destructive"
      />
    </>
  );
}
