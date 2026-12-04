import { describe, expect, it } from "vitest";
import { familyReleased, qualifiesRecord } from "@/lib/genepath/profile-rules";
import A from "@/lib/genepath/profiles/result_A.json";
import B from "@/lib/genepath/profiles/result_B.json";
import C from "@/lib/genepath/profiles/result_C.json";
import D from "@/lib/genepath/profiles/result_D.json";
const profiles = [A, B, C, D];
describe("Public-record profile rules", () => {
  it("keeps family locked before case review", () => {
    expect(familyReleased(null, A.runId)).toBe(false);
  });
  it("releases only the reviewed case, not another profile", () => {
    expect(familyReleased({ runId: A.runId, reviewer: "Constructed review" }, A.runId)).toBe(true);
    expect(familyReleased({ runId: A.runId, reviewer: "Constructed review" }, B.runId)).toBe(false);
  });
  it("requires a named review", () => {
    expect(familyReleased({ runId: A.runId, reviewer: " " }, A.runId)).toBe(false);
  });
  it("requires classification and at least one review star", () => {
    expect(
      qualifiesRecord("CFTR", {
        genes: [{ symbol: "CFTR" }],
        classification: "Pathogenic",
        stars: 1,
      }),
    ).toBe(true);
    expect(
      qualifiesRecord("CFTR", {
        genes: [{ symbol: "CFTR" }],
        classification: "Pathogenic",
        stars: 0,
      }),
    ).toBe(false);
    expect(
      qualifiesRecord("CFTR", { genes: [{ symbol: "CFTR" }], classification: "", stars: 1 }),
    ).toBe(false);
  });
  it("never selects the wrong gene", () => {
    expect(
      qualifiesRecord("CFTR", {
        genes: [{ symbol: "BRCA1" }],
        classification: "Pathogenic",
        stars: 1,
      }),
    ).toBe(false);
  });
  it("uses CFTR, PAH, SMN1 and DMD in four separate result files", () => {
    expect(profiles.map((p) => p.gene)).toEqual(["CFTR", "PAH", "SMN1", "DMD"]);
    expect(new Set(profiles.map((p) => p.accession)).size).toBe(4);
  });
  it("selects the first qualifying API record, never a later cleaner outcome", () => {
    for (const p of profiles) {
      expect(p.selection.checked.at(-1)?.qualifies).toBe(true);
      expect(p.selection.checked.slice(0, -1).some((r) => r.qualifies)).toBe(false);
      expect(p.reviewStars).toBeGreaterThanOrEqual(1);
      expect(p.reviewStatus.startsWith("no assertion criteria")).toBe(false);
    }
  });
  it("preserves absent frequency and patient phase instead of inventing values", () => {
    for (const p of profiles)
      for (const v of p.variants) {
        expect(v.frequency).toBeNull();
        expect(v.phase).toBe("unknown");
        expect(v.matchedTerms).toEqual([]);
      }
  });
  it("keeps medicine facts separate and Qatar access unverified", () => {
    for (const p of profiles)
      for (const v of p.variants) {
        expect(v.medicine.facts).toHaveLength(3);
        expect(v.medicine.qatar).toBe("NOT VERIFIED");
      }
  });
});
