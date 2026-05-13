// ============================================================
// /board — Kanban Board Page
// ============================================================

"use client";

import { BoardView } from "@/components/board/board-view";

export default function BoardPage() {
  return (
    <div>
      <div className="px-6 pt-6 pb-2">
        <h1 className="text-2xl font-bold tracking-tight">Pipeline Board</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Drag and drop leads between stages to update their status.
        </p>
      </div>
      <BoardView />
    </div>
  );
}
