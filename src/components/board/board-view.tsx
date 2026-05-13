// ============================================================
// Kanban Board View
// ============================================================
// Full DnD Kit board with drag-and-drop between columns,
// transition validation, optimistic updates, and toast errors.
// ============================================================

"use client";

import { useState, useMemo, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  closestCenter,
} from "@dnd-kit/core";
import { useLeads } from "@/hooks/use-leads";
import { useUpdateLeadStatus } from "@/hooks/use-lead-mutations";
import { getAllStatuses } from "@/lib/transitions";
import { canTransition } from "@/lib/transitions";
import { BoardColumn } from "./board-column";
import { BoardCard } from "./board-card";
import { SkeletonTable } from "@/components/shared/skeleton-table";
import { ErrorState } from "@/components/shared/error-state";
import { toast } from "sonner";
import type { Lead, LeadStatus } from "@/types/lead";
import { STATUS_CONFIG } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

function BoardSkeleton() {
  return (
    <div className="flex gap-4 p-6 overflow-x-auto">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-xl bg-muted/30 border min-w-[280px] w-[280px] shrink-0"
        >
          <div className="flex items-center gap-2 px-3 py-3 border-b">
            <Skeleton className="h-2.5 w-2.5 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="ml-auto h-5 w-8 rounded-full" />
          </div>
          <div className="p-2 space-y-2">
            {Array.from({ length: 3 + Math.floor(Math.random() * 3) }).map((_, j) => (
              <Skeleton key={j} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BoardView() {
  const { data: leads = [], isLoading, isError, refetch } = useLeads();
  const updateStatusMut = useUpdateLeadStatus();
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [overColumn, setOverColumn] = useState<LeadStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor)
  );

  const allStatuses = getAllStatuses();

  // Group leads by status
  const leadsByStatus = useMemo(() => {
    const grouped = new Map<LeadStatus, Lead[]>();
    for (const status of allStatuses) {
      grouped.set(status, []);
    }
    for (const lead of leads) {
      grouped.get(lead.status)?.push(lead);
    }
    return grouped;
  }, [leads, allStatuses]);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const lead = leads.find((l) => l.id === event.active.id);
      if (lead) setActiveLead(lead);
    },
    [leads]
  );

  const handleDragOver = useCallback(
    (event: { over: { id: string | number } | null }) => {
      if (event.over) {
        setOverColumn(event.over.id as LeadStatus);
      } else {
        setOverColumn(null);
      }
    },
    []
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveLead(null);
      setOverColumn(null);

      const { active, over } = event;
      if (!over) return;

      const leadId = active.id as string;
      const targetStatus = over.id as LeadStatus;
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) return;

      // Same column — no-op
      if (lead.status === targetStatus) return;

      // Validate transition
      if (!canTransition(lead.status, targetStatus)) {
        toast.error(
          `Cannot move from ${STATUS_CONFIG[lead.status].label} to ${STATUS_CONFIG[targetStatus].label}`,
          { description: "This status transition is not allowed." }
        );
        return;
      }

      // Optimistic update via mutation
      updateStatusMut.mutate({ id: leadId, status: targetStatus });
    },
    [leads, updateStatusMut]
  );

  const handleDragCancel = useCallback(() => {
    setActiveLead(null);
    setOverColumn(null);
  }, []);

  if (isLoading) return <BoardSkeleton />;

  if (isError) {
    return (
      <div className="p-6">
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 p-6 overflow-x-auto h-[calc(100vh-7.5rem)]">
        {allStatuses.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            leads={leadsByStatus.get(status) ?? []}
            isOver={overColumn === status}
          />
        ))}
      </div>

      {/* Drag Overlay — rendered on top of everything */}
      <DragOverlay dropAnimation={{
        duration: 200,
        easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
      }}>
        {activeLead ? (
          <div className="w-[260px]">
            <BoardCard lead={activeLead} isDragOverlay />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
