// ============================================================
// Zustand UI Store
// ============================================================
// Manages UI-only state: row selection, sidebar collapse,
// command palette visibility. No server state here.
// ============================================================

import { create } from "zustand";

interface UIState {
  // Row selection
  selectedLeadIds: Set<string>;
  toggleLeadSelection: (id: string) => void;
  selectLeads: (ids: string[]) => void;
  clearSelection: () => void;
  isLeadSelected: (id: string) => boolean;

  // Sidebar
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Command palette
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // ---- Row Selection ----
  selectedLeadIds: new Set<string>(),

  toggleLeadSelection: (id: string) =>
    set((state) => {
      const next = new Set(state.selectedLeadIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return { selectedLeadIds: next };
    }),

  selectLeads: (ids: string[]) =>
    set(() => ({ selectedLeadIds: new Set(ids) })),

  clearSelection: () => set(() => ({ selectedLeadIds: new Set() })),

  isLeadSelected: (id: string) => get().selectedLeadIds.has(id),

  // ---- Sidebar ----
  isSidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  // ---- Command Palette ----
  isCommandPaletteOpen: false,
  setCommandPaletteOpen: (open: boolean) =>
    set(() => ({ isCommandPaletteOpen: open })),
}));
