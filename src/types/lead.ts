// ============================================================
// Lead Types & Enums
// ============================================================

export enum LeadStatus {
  NEW = "NEW",
  CONTACTED = "CONTACTED",
  QUALIFIED = "QUALIFIED",
  CONVERTED = "CONVERTED",
  LOST = "LOST",
}

export enum LeadSource {
  WEBSITE = "WEBSITE",
  REFERRAL = "REFERRAL",
  LINKEDIN = "LINKEDIN",
  COLD_CALL = "COLD_CALL",
  ADVERTISEMENT = "ADVERTISEMENT",
  EVENT = "EVENT",
  OTHER = "OTHER",
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  created_at: string;
  updated_at: string;
}

export type CreateLeadInput = Pick<Lead, "name" | "email" | "phone" | "source">;

export type UpdateLeadInput = Partial<CreateLeadInput> & {
  status?: LeadStatus;
};

export interface LeadFilterParams {
  search?: string;
  status?: LeadStatus[];
  sort?: LeadSortOption;
}

export type LeadSortOption =
  | "name_asc"
  | "name_desc"
  | "email_asc"
  | "email_desc"
  | "updated_asc"
  | "updated_desc"
  | "created_asc"
  | "created_desc";

export interface BulkActionResult {
  success: number;
  failed: number;
  errors: Map<string, string>;
}
