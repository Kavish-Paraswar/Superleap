// ============================================================
// Kanban Board Column
// ============================================================

"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/lib/constants";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BoardCard } from "./board-card";
import type { Lead, LeadStatus } from "@/types/lead";

interface BoardColumnProps {
  status: LeadStatus;
  leads: Lead[];
  isOver: boolean;
}

export function BoardColumn({ status, leads, isOver }: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
    data: { status },
  });

  const config = STATUS_CONFIG[status];

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl bg-muted/30 border min-w-[280px] w-[280px] shrink-0 transition-colors",
        isOver && "bg-primary/5 border-primary/30"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center gap-2 px-3 py-3 border-b">
        <span
          className={cn("h-2.5 w-2.5 rounded-full", config.dotClass)}
          aria-hidden="true"
        />
        <h3 className="text-sm font-semibold text-foreground">
          {config.label}
        </h3>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {leads.length}
        </span>
      </div>

      {/* Cards */}
      <ScrollArea className="flex-1">
        <div
          ref={setNodeRef}
          className={cn(
            "p-2 space-y-2 min-h-[200px] transition-colors rounded-b-xl",
            isOver && "bg-primary/5"
          )}
        >
          {leads.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-xs text-muted-foreground">
              No leads
            </div>
          ) : (
            leads.map((lead) => (
              <BoardCard key={lead.id} lead={lead} />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
