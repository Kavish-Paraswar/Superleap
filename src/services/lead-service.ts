// ============================================================
// API Service Layer
// ============================================================
// All data operations go through this service. Components
// never fetch/mutate data directly — they use hooks that
// call these functions.
//
// This is an in-memory mock API with simulated latency.
// Swapping to a real API requires only changing this file.
// ============================================================

import {
  Lead,
  LeadStatus,
  CreateLeadInput,
  UpdateLeadInput,
  LeadFilterParams,
  BulkActionResult,
} from "@/types/lead";
import { canTransition } from "@/lib/transitions";
import { generateMockLeads } from "./mock-data";

// ---- In-Memory Store ----

let leads: Lead[] = [];
let initialized = false;

function initStore() {
  if (!initialized) {
    leads = generateMockLeads(5000);
    initialized = true;
  }
}

// ---- Simulated Latency ----

function delay(ms?: number): Promise<void> {
  const duration = ms ?? 200 + Math.random() * 300;
  return new Promise((resolve) => setTimeout(resolve, duration));
}

// ~5% random failure for testing error handling
function maybeThrow() {
  if (Math.random() < 0.05) {
    throw new Error("Simulated server error. Please try again.");
  }
}

// ---- UUID Generator ----

let idCounter = 10000;
function generateId(): string {
  idCounter++;
  return `lead_${String(idCounter).padStart(5, "0")}`;
}

// ---- Query & Filter ----

function filterAndSortLeads(params: LeadFilterParams): Lead[] {
  let result = [...leads];

  // Search by name or email
  if (params.search) {
    const q = params.search.toLowerCase();
    result = result.filter(
      (lead) =>
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q)
    );
  }

  // Filter by status
  if (params.status && params.status.length > 0) {
    const statusSet = new Set(params.status);
    result = result.filter((lead) => statusSet.has(lead.status));
  }

  // Sort
  if (params.sort) {
    const [field, direction] = params.sort.split("_") as [string, string];
    const multiplier = direction === "desc" ? -1 : 1;

    result.sort((a, b) => {
      let aVal: string;
      let bVal: string;

      switch (field) {
        case "name":
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case "email":
          aVal = a.email.toLowerCase();
          bVal = b.email.toLowerCase();
          break;
        case "updated":
          aVal = a.updated_at;
          bVal = b.updated_at;
          break;
        case "created":
          aVal = a.created_at;
          bVal = b.created_at;
          break;
        default:
          return 0;
      }

      return aVal < bVal ? -1 * multiplier : aVal > bVal ? 1 * multiplier : 0;
    });
  }

  return result;
}

// ============================================================
// Public API
// ============================================================

export async function getLeads(params: LeadFilterParams = {}): Promise<Lead[]> {
  initStore();
  await delay();
  return filterAndSortLeads(params);
}

export async function getLead(id: string): Promise<Lead> {
  initStore();
  await delay(150);
  const lead = leads.find((l) => l.id === id);
  if (!lead) throw new Error(`Lead "${id}" not found`);
  return { ...lead };
}

export async function createLead(input: CreateLeadInput): Promise<Lead> {
  initStore();
  await delay(300);
  maybeThrow();

  const now = new Date().toISOString();
  const newLead: Lead = {
    id: generateId(),
    name: input.name,
    email: input.email,
    phone: input.phone || "",
    source: input.source,
    status: LeadStatus.NEW,
    created_at: now,
    updated_at: now,
  };

  leads.unshift(newLead);
  return { ...newLead };
}

export async function updateLead(
  id: string,
  input: UpdateLeadInput
): Promise<Lead> {
  initStore();
  await delay(300);
  maybeThrow();

  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) throw new Error(`Lead "${id}" not found`);

  // Validate status transition if changing status
  if (input.status && input.status !== leads[index].status) {
    if (!canTransition(leads[index].status, input.status)) {
      throw new Error(
        `Invalid transition: ${leads[index].status} → ${input.status}`
      );
    }
  }

  leads[index] = {
    ...leads[index],
    ...input,
    updated_at: new Date().toISOString(),
  };

  return { ...leads[index] };
}

export async function deleteLead(id: string): Promise<void> {
  initStore();
  await delay(200);
  maybeThrow();

  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) throw new Error(`Lead "${id}" not found`);
  leads.splice(index, 1);
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus
): Promise<Lead> {
  return updateLead(id, { status });
}

// ---- Bulk Operations ----

export async function deleteLeads(ids: string[]): Promise<BulkActionResult> {
  initStore();
  await delay(500);

  const result: BulkActionResult = {
    success: 0,
    failed: 0,
    errors: new Map(),
  };

  for (const id of ids) {
    const index = leads.findIndex((l) => l.id === id);
    if (index === -1) {
      result.failed++;
      result.errors.set(id, "Lead not found");
    } else if (Math.random() < 0.03) {
      // Simulate occasional per-item failure
      result.failed++;
      result.errors.set(id, "Server error processing this lead");
    } else {
      leads.splice(index, 1);
      result.success++;
    }
  }

  return result;
}

export async function updateLeadsStatus(
  ids: string[],
  status: LeadStatus
): Promise<BulkActionResult> {
  initStore();
  await delay(500);

  const result: BulkActionResult = {
    success: 0,
    failed: 0,
    errors: new Map(),
  };

  for (const id of ids) {
    const index = leads.findIndex((l) => l.id === id);
    if (index === -1) {
      result.failed++;
      result.errors.set(id, "Lead not found");
      continue;
    }

    if (!canTransition(leads[index].status, status)) {
      result.failed++;
      result.errors.set(
        id,
        `Cannot transition from ${leads[index].status} to ${status}`
      );
      continue;
    }

    leads[index] = {
      ...leads[index],
      status,
      updated_at: new Date().toISOString(),
    };
    result.success++;
  }

  return result;
}

// ---- Undo Support ----

export async function restoreLead(lead: Lead): Promise<Lead> {
  initStore();
  await delay(150);
  // Restore at original position or beginning
  leads.unshift({ ...lead });
  return { ...lead };
}
