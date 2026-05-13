// ============================================================
// Application Constants
// ============================================================

import { LeadSource, LeadStatus, type LeadSortOption } from "@/types/lead";

// ---- Status Colors ----

export const STATUS_CONFIG: Record<
  LeadStatus,
  { label: string; color: string; bgClass: string; textClass: string; dotClass: string }
> = {
  [LeadStatus.NEW]: {
    label: "New",
    color: "#3b82f6",
    bgClass: "bg-blue-500/10 dark:bg-blue-500/20",
    textClass: "text-blue-700 dark:text-blue-400",
    dotClass: "bg-blue-500",
  },
  [LeadStatus.CONTACTED]: {
    label: "Contacted",
    color: "#eab308",
    bgClass: "bg-yellow-500/10 dark:bg-yellow-500/20",
    textClass: "text-yellow-700 dark:text-yellow-400",
    dotClass: "bg-yellow-500",
  },
  [LeadStatus.QUALIFIED]: {
    label: "Qualified",
    color: "#a855f7",
    bgClass: "bg-purple-500/10 dark:bg-purple-500/20",
    textClass: "text-purple-700 dark:text-purple-400",
    dotClass: "bg-purple-500",
  },
  [LeadStatus.CONVERTED]: {
    label: "Converted",
    color: "#22c55e",
    bgClass: "bg-green-500/10 dark:bg-green-500/20",
    textClass: "text-green-700 dark:text-green-400",
    dotClass: "bg-green-500",
  },
  [LeadStatus.LOST]: {
    label: "Lost",
    color: "#ef4444",
    bgClass: "bg-red-500/10 dark:bg-red-500/20",
    textClass: "text-red-700 dark:text-red-400",
    dotClass: "bg-red-500",
  },
};

// ---- Source Labels ----

export const SOURCE_LABELS: Record<LeadSource, string> = {
  [LeadSource.WEBSITE]: "Website",
  [LeadSource.REFERRAL]: "Referral",
  [LeadSource.LINKEDIN]: "LinkedIn",
  [LeadSource.COLD_CALL]: "Cold Call",
  [LeadSource.ADVERTISEMENT]: "Advertisement",
  [LeadSource.EVENT]: "Event",
  [LeadSource.OTHER]: "Other",
};

// ---- Sort Options ----

export const SORT_OPTIONS: { value: LeadSortOption; label: string }[] = [
  { value: "name_asc", label: "Name A→Z" },
  { value: "name_desc", label: "Name Z→A" },
  { value: "updated_desc", label: "Recently Updated" },
  { value: "updated_asc", label: "Oldest Updated" },
  { value: "created_desc", label: "Newest Created" },
  { value: "created_asc", label: "Oldest Created" },
];

// ---- Search Debounce ----

export const SEARCH_DEBOUNCE_MS = 300;
