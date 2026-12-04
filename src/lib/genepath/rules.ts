export const statusOrder: Record<string, number> = {
  undecided: 0,
  "not assessed": 1,
  uncertain: 2,
  classified: 3,
};
export function rankVariants<T extends { id: string; status: string; matchCount: number }>(
  variants: T[],
): T[] {
  return [...variants].sort(
    (a, b) =>
      (statusOrder[a.status] ?? 4) - (statusOrder[b.status] ?? 4) ||
      b.matchCount - a.matchCount ||
      a.id.localeCompare(b.id),
  );
}
export type DemoApproval = { runId: string; clinician: string; fictional: true };
export function canViewFamily(approval: DemoApproval | null, runId: string) {
  return (
    approval?.fictional === true && approval.runId === runId && approval.clinician.trim().length > 0
  );
}
