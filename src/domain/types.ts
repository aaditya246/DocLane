export const SERVICES = ["POLICE_CERT", "APOSTILLE", "FINGERPRINT"] as const;
export type Service = (typeof SERVICES)[number];

/** The normal path, in order. An order moves along it one step at a time. */
export const PATH = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"] as const;
export type PathStage = (typeof PATH)[number];

export const STAGES = [...PATH, "ON_HOLD"] as const;
export type Stage = (typeof STAGES)[number];

export type Order = {
  reference: string;
  customerName: string;
  email: string;
  service: Service;
  receivedOn: string;
  stage: Stage;
  stageSince: string;
  neededBy: string | null;
  heldFrom: Stage | null;
  holdReason: string | null;
};

export const SERVICE_LABELS: Record<Service, string> = {
  POLICE_CERT: "Police certificate",
  APOSTILLE: "Apostille",
  FINGERPRINT: "Fingerprinting",
};

export const STAGE_LABELS: Record<Stage, string> = {
  RECEIVED: "Received",
  DOCS_CHECKED: "Documents checked",
  SUBMITTED: "Submitted",
  ISSUED: "Issued",
  DELIVERED: "Delivered",
  ON_HOLD: "On hold",
};
