export type ServiceKey = "solar" | "fitout" | "landscape";
export type Urgency = "standard" | "priority" | "emergency";

export interface Intake {
  businessName: string;
  contactName: string;
  suburb: string;
  state: string;
  service: ServiceKey;
  quantity: number;
  urgency: Urgency;
  notes: string;
}

export interface QuoteLine {
  label: string;
  detail: string;
  amount: number;
}

export interface Quote {
  id: string;
  createdAt: string; // ISO
  intake: Intake;
  lines: QuoteLine[];
  subtotal: number;
  gst: number;
  total: number;
  deposit: number;
  validUntil: string; // ISO date
  crmId: string;
  driveFolder: string;
  seed: boolean;
}

export type PaymentStatus = "failed" | "recovered" | "escalated";

export interface Member {
  id: string;
  name: string;
  plan: string;
  amount: number;
  reason: string;
  /** Deterministic demo outcome of the retry cycle. */
  outcome: "recover" | "escalate";
  status: PaymentStatus;
  attempts: number;
  reminderPreview: string | null;
  alertPreview: string | null;
  lastRunAt: string | null;
}

export type LogLevel = "info" | "success" | "warn" | "alert";

export interface LogEntry {
  id: string;
  ts: string; // ISO
  source: "quote" | "payments" | "system";
  level: LogLevel;
  message: string;
}

export interface DemoState {
  version: 1;
  quotes: Quote[];
  members: Member[];
  log: LogEntry[];
}
