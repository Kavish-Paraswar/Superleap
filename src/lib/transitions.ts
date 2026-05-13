// ============================================================
// Centralized Status Transition Engine
// ============================================================
// All status transition logic lives here. Components NEVER
// hardcode which transitions are valid — they consume these
// utilities exclusively.
// ============================================================

import { LeadStatus } from "@/types/lead";

/**
 * Adjacency map defining valid status transitions.
 * Each key maps to an array of statuses it can transition to.
 */
const TRANSITION_MAP: Record<LeadStatus, LeadStatus[]> = {
  [LeadStatus.NEW]: [LeadStatus.CONTACTED, LeadStatus.LOST],
  [LeadStatus.CONTACTED]: [LeadStatus.QUALIFIED, LeadStatus.LOST],
  [LeadStatus.QUALIFIED]: [LeadStatus.CONVERTED, LeadStatus.LOST],
  [LeadStatus.CONVERTED]: [], // terminal
  [LeadStatus.LOST]: [],      // terminal
};

/**
 * Returns the list of valid next statuses for a given current status.
 */
export function getValidTransitions(status: LeadStatus): LeadStatus[] {
  return TRANSITION_MAP[status] ?? [];
}

/**
 * Checks whether a transition from `from` to `to` is valid.
 */
export function canTransition(from: LeadStatus, to: LeadStatus): boolean {
  return TRANSITION_MAP[from]?.includes(to) ?? false;
}

/**
 * Checks whether a status is terminal (no further transitions allowed).
 */
export function isTerminalStatus(status: LeadStatus): boolean {
  return getValidTransitions(status).length === 0;
}

/**
 * Returns the ordered list of all statuses for display (e.g., board columns).
 */
export function getAllStatuses(): LeadStatus[] {
  return [
    LeadStatus.NEW,
    LeadStatus.CONTACTED,
    LeadStatus.QUALIFIED,
    LeadStatus.CONVERTED,
    LeadStatus.LOST,
  ];
}

/**
 * Given a set of leads, returns transitions valid for ALL of them.
 * Used for bulk status update — only transitions shared by every
 * selected lead are shown.
 */
export function getCommonTransitions(statuses: LeadStatus[]): LeadStatus[] {
  if (statuses.length === 0) return [];

  const transitionSets = statuses.map(
    (s) => new Set(getValidTransitions(s))
  );

  const first = transitionSets[0];
  return [...first].filter((t) =>
    transitionSets.every((set) => set.has(t))
  );
}
