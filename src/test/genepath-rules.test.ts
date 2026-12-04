import { describe, expect, it } from "vitest";
import { canViewFamily, rankVariants } from "@/lib/genepath/rules";
import result from "@/lib/genepath/result.json";

describe("GENEPATH evidence and review rules", () => {
  it("orders gaps undecided, not assessed, uncertain, classified", () => {
    const rows = ["classified", "uncertain", "not assessed", "undecided"].map((status) => ({
      id: status,
      status,
      matchCount: 0,
    }));
    expect(rankVariants(rows).map((v) => v.status)).toEqual([
      "undecided",
      "not assessed",
      "uncertain",
      "classified",
    ]);
  });
  it("uses matched symptom counts within each evidence group", () => {
    expect(
      rankVariants([
        { id: "low", status: "undecided", matchCount: 1 },
        { id: "high", status: "undecided", matchCount: 3 },
      ]).map((v) => v.id),
    ).toEqual(["high", "low"]);
  });
  it("keeps the family view locked before sign-off", () => {
    expect(canViewFamily(null, "GP-DEMO-001")).toBe(false);
  });
  it("unlocks only after a named fictional clinician signs off the same run", () => {
    expect(
      canViewFamily({ runId: "GP-DEMO-001", clinician: "Dr Noor", fictional: true }, "GP-DEMO-001"),
    ).toBe(true);
    expect(
      canViewFamily({ runId: "other", clinician: "Dr Noor", fictional: true }, "GP-DEMO-001"),
    ).toBe(false);
    expect(
      canViewFamily({ runId: "GP-DEMO-001", clinician: " ", fictional: true }, "GP-DEMO-001"),
    ).toBe(false);
  });
  it("keeps Qatar medicine access NOT VERIFIED for every invented change", () => {
    expect(result.variants).toHaveLength(6);
    for (const v of result.variants) expect(v.medicine.qatar).toBe("NOT VERIFIED");
  });
  it("keeps three separate medicine facts", () => {
    for (const v of result.variants)
      expect(v.medicine.facts.map((f) => f.label)).toEqual([
        "CPIC gene and medicine pair",
        "Guideline names this allele",
        "Drug label lists this variant",
      ]);
  });
  it("never asserts phase from the fictional unphased file", () => {
    for (const v of result.variants) expect(v.phase).toBe("unknown");
  });
  it("withholds classifications for invented alleles without public identity", () => {
    for (const v of result.variants) expect(v.classification).toBeNull();
  });
});
