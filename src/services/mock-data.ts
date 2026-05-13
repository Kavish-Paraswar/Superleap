// ============================================================
// Mock Data Generator
// ============================================================
// Generates 5000+ realistic leads with deterministic seeding
// for a consistent development experience.
// ============================================================

import { Lead, LeadSource, LeadStatus } from "@/types/lead";

const FIRST_NAMES = [
  "James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda",
  "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
  "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Lisa", "Daniel", "Nancy",
  "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
  "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle",
  "Kenneth", "Carol", "Kevin", "Amanda", "Brian", "Dorothy", "George", "Melissa",
  "Timothy", "Deborah", "Ronald", "Stephanie", "Edward", "Rebecca", "Jason", "Sharon",
  "Jeffrey", "Laura", "Ryan", "Cynthia", "Jacob", "Kathleen", "Gary", "Amy",
  "Nicholas", "Angela", "Eric", "Shirley", "Jonathan", "Anna", "Stephen", "Brenda",
  "Larry", "Pamela", "Justin", "Emma", "Scott", "Nicole", "Brandon", "Helen",
  "Benjamin", "Samantha", "Samuel", "Katherine", "Raymond", "Christine", "Gregory", "Debra",
  "Frank", "Rachel", "Alexander", "Carolyn", "Patrick", "Janet", "Jack", "Catherine",
  "Aisha", "Priya", "Wei", "Yuki", "Carlos", "Fatima", "Ahmed", "Sofia",
  "Hiroshi", "Olga", "Raj", "Ingrid", "Diego", "Mei", "Hassan", "Svetlana",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
  "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
  "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
  "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill",
  "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell",
  "Mitchell", "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner", "Diaz",
  "Parker", "Cruz", "Edwards", "Collins", "Reyes", "Stewart", "Morris", "Morales",
  "Murphy", "Cook", "Rogers", "Gutierrez", "Ortiz", "Morgan", "Cooper", "Peterson",
  "Bailey", "Reed", "Kelly", "Howard", "Ramos", "Kim", "Cox", "Ward",
  "Richardson", "Watson", "Brooks", "Chavez", "Wood", "James", "Bennett", "Gray",
  "Mendoza", "Ruiz", "Hughes", "Price", "Alvarez", "Castillo", "Sanders", "Patel",
  "Chen", "Yamamoto", "Singh", "Mueller", "Johansson", "Ivanov", "Tanaka", "Okonkwo",
];

const DOMAINS = [
  "gmail.com", "yahoo.com", "outlook.com", "company.com", "techcorp.io",
  "startup.co", "enterprise.net", "business.org", "acme.com", "innovate.io",
  "solutions.com", "digital.co", "future.tech", "global.org", "services.net",
];

const PHONE_PREFIXES = [
  "+1", "+44", "+91", "+61", "+49", "+33", "+81", "+86", "+55", "+34",
];

// Simple seeded PRNG for deterministic generation
function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function generatePhone(rng: () => number): string {
  const prefix = pick(PHONE_PREFIXES, rng);
  const digits = Array.from({ length: 10 }, () => Math.floor(rng() * 10)).join("");
  return `${prefix} ${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function generateDate(rng: () => number, daysAgo: number): string {
  const now = Date.now();
  const offset = Math.floor(rng() * daysAgo * 24 * 60 * 60 * 1000);
  return new Date(now - offset).toISOString();
}

const STATUSES = Object.values(LeadStatus);
const SOURCES = Object.values(LeadSource);

// Status distribution weights: more NEW and CONTACTED leads in a realistic pipeline
const STATUS_WEIGHTS: Record<LeadStatus, number> = {
  [LeadStatus.NEW]: 0.30,
  [LeadStatus.CONTACTED]: 0.25,
  [LeadStatus.QUALIFIED]: 0.20,
  [LeadStatus.CONVERTED]: 0.15,
  [LeadStatus.LOST]: 0.10,
};

function pickWeightedStatus(rng: () => number): LeadStatus {
  const r = rng();
  let cumulative = 0;
  for (const status of STATUSES) {
    cumulative += STATUS_WEIGHTS[status];
    if (r <= cumulative) return status;
  }
  return LeadStatus.NEW;
}

export function generateMockLeads(count: number = 5000, seed: number = 42): Lead[] {
  const rng = createRng(seed);
  const leads: Lead[] = [];
  const emailSet = new Set<string>();

  for (let i = 0; i < count; i++) {
    const firstName = pick(FIRST_NAMES, rng);
    const lastName = pick(LAST_NAMES, rng);
    const name = `${firstName} ${lastName}`;

    // Generate unique email
    let email: string;
    let attempt = 0;
    do {
      const suffix = attempt > 0 ? `${attempt}` : "";
      email = `${firstName.toLowerCase()}${suffix}.${lastName.toLowerCase()}@${pick(DOMAINS, rng)}`;
      attempt++;
    } while (emailSet.has(email));
    emailSet.add(email);

    const createdAt = generateDate(rng, 365);
    const updatedOffset = Math.floor(rng() * 30 * 24 * 60 * 60 * 1000);
    const updatedAt = new Date(
      Math.min(Date.now(), new Date(createdAt).getTime() + updatedOffset)
    ).toISOString();

    leads.push({
      id: `lead_${String(i + 1).padStart(5, "0")}`,
      name,
      email,
      phone: rng() > 0.2 ? generatePhone(rng) : "",
      status: pickWeightedStatus(rng),
      source: pick(SOURCES, rng),
      created_at: createdAt,
      updated_at: updatedAt,
    });
  }

  return leads;
}
