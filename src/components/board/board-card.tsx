// ============================================================
// Kanban Board Card
// ============================================================

"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { SOURCE_LABELS } from "@/lib/constants";
import { isTerminalStatus } from "@/lib/transitions";
import { Mail, GripVertical } from "lucide-react";
import type { Lead } from "@/types/lead";
import Link from "next/link";

interface BoardCardProps {
  lead: Lead;
  isDragOverlay?: boolean;
}

export function BoardCard({ lead, isDragOverlay = false }: BoardCardProps) {
  const terminal = isTerminalStatus(lead.status);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: lead.id,
    data: { lead },
    disabled: terminal,
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 50 : undefined,
      }
    : undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative p-3 transition-shadow cursor-default",
        isDragging && "opacity-50 shadow-lg",
        isDragOverlay && "shadow-xl rotate-2 scale-105",
        !terminal && "cursor-grab active:cursor-grabbing",
        terminal && "opacity-75"
      )}
    >
      <div className="flex items-start gap-2">
        {/* Drag handle */}
        {!terminal && (
          <button
            {...listeners}
            {...attributes}
            className="mt-0.5 shrink-0 rounded p-0.5 text-muted-foreground/40 hover:text-muted-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Drag ${lead.name}`}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <Link
            href={`/leads/${lead.id}`}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors line-clamp-1"
            onClick={(e) => isDragging && e.preventDefault()}
          >
            {lead.name}
          </Link>
          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
            <Mail className="h-3 w-3 shrink-0" />
            <span className="truncate">{lead.email}</span>
          </div>
          <div className="mt-2 text-[11px] text-muted-foreground/70">
            {SOURCE_LABELS[lead.source]}
          </div>
        </div>
      </div>
    </Card>
  );
}
