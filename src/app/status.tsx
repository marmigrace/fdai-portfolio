import type { EvidenceState } from "../lib/evidence";

const LABEL: Record<EvidenceState, string> = {
  complete: "Evidence complete",
  incomplete: "Incomplete",
  planned: "Planned",
};

export function StatusBadge({ state }: { state: EvidenceState }) {
  return <span className={state === "complete" ? "badge complete" : "badge"}>{LABEL[state]}</span>;
}
