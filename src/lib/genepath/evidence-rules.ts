export type ClaimVerification = { opened: boolean; claimFound: boolean; verifiedAt: string | null };
export function verificationBadge(
  claim: ClaimVerification | null | undefined,
): "Verified" | "Not yet verified" {
  return claim?.opened === true &&
    claim.claimFound === true &&
    typeof claim.verifiedAt === "string" &&
    claim.verifiedAt.length > 0
    ? "Verified"
    : "Not yet verified";
}
export const qatarSourceOrder = ["sidra", "hamad", "moph", "qna", "biobank", "qf", "qatar-papers"];
export function orderSources<T extends { id: string }>(sources: T[]): T[] {
  return [...sources].sort((a, b) => {
    const ai = a.id.startsWith("qatar-paper-") ? 7 : qatarSourceOrder.indexOf(a.id);
    const bi = b.id.startsWith("qatar-paper-") ? 7 : qatarSourceOrder.indexOf(b.id);
    return (ai < 0 ? 100 : ai) - (bi < 0 ? 100 : bi);
  });
}
