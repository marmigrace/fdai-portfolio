import type { Manifest } from "./manifest";

export type EvidenceState = "complete" | "incomplete" | "planned";
export interface Assessment {
  state: EvidenceState;
  reasons: string[];
}

export const STALE_AFTER_DAYS = 180;
const DAY = 86_400_000;

/** Complete only when every evidence field is present and fresh. A claimed status never overrides this. */
export function assessEvidence(m: Manifest, now: Date): Assessment {
  if (m.status === "planned") return { state: "planned", reasons: ["No evidence yet: project is planned."] };
  const e = m.evidence;
  const reasons: string[] = [];
  if (!e.revision) reasons.push("Missing revision.");
  if (!e.commands?.length) reasons.push("Missing reproducible commands.");
  if (!e.evidenceUrls?.length) reasons.push("Missing evidence URLs.");
  if (!e.limitations?.length) reasons.push("Missing limitations.");
  if (!e.testStatus) reasons.push("Missing test status.");
  else if (e.testStatus !== "passed") reasons.push(`Test status is "${e.testStatus}", not "passed".`);
  if (!e.checkedOn) reasons.push("Missing evidence date.");
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(e.checkedOn) || Number.isNaN(Date.parse(e.checkedOn))) {
    reasons.push("Evidence date is not a valid YYYY-MM-DD date.");
  } else {
    const age = Math.floor((now.getTime() - Date.parse(e.checkedOn)) / DAY);
    if (age < 0) reasons.push("Evidence date is in the future.");
    else if (age > STALE_AFTER_DAYS) reasons.push(`Evidence is stale: checked ${age} days ago (limit ${STALE_AFTER_DAYS}).`);
  }
  return { state: reasons.length ? "incomplete" : "complete", reasons };
}
