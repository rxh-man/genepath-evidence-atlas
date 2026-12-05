export type ReviewApproval = { runId: string; reviewer: string; reviewedAt?: string };
export function familyReleased(approval: ReviewApproval | null, runId: string) {
  return approval?.runId === runId && approval.reviewer.trim().length > 0;
}
export function qualifiesRecord(
  gene: string,
  record: { genes: Array<{ symbol: string }>; classification: string; stars: number },
) {
  return (
    record.genes.some((g) => g.symbol === gene) &&
    record.classification.length > 0 &&
    record.stars >= 1
  );
}
