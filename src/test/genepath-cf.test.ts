import { describe, expect, it } from "vitest";
import { cfQuestions, matchingQuestions, reviewComplete, secondCfRecord } from "@/lib/genepath/cf-rules";
describe("CF addendum rules", () => {
  it("requires all four review checks", () => {
    expect(reviewComplete([true, true, true, true])).toBe(true);
    for (let index = 0; index < 4; index++) expect(reviewComplete(Array.from({ length: 4 }, (_, position) => position !== index))).toBe(false);
    expect(reviewComplete([true, true, true])).toBe(false);
  });
  it("prioritises F508del before G551D and preserves saved order within an allele", () => {
    const records = [{ gene: "CFTR", name: "p.Gly551Asp", classification: "Pathogenic", id: 1 }, { gene: "CFTR", name: "p.Phe508del", classification: "Likely benign", id: 2 }, { gene: "CFTR", name: "p.Phe508del", classification: "Likely pathogenic", id: 3 }, { gene: "CFTR", name: "p.Phe508del", classification: "Pathogenic", id: 4 }];
    expect(secondCfRecord(records)?.id).toBe(3);
    expect(secondCfRecord(records.slice(0, 2))?.id).toBe(1);
    expect(secondCfRecord([{ gene: "PAH", name: "F508del", classification: "Pathogenic" }])).toBeNull();
  });
  it("never substitutes a record when neither declared allele is present", () => {
    expect(secondCfRecord([{ gene: "CFTR", name: "p.Ile1106=", classification: "Likely benign" }])).toBeNull();
  });
  it("has ten questions across the four requested groups", () => {
    expect(cfQuestions).toHaveLength(10);
    expect([...new Set(cfQuestions.map((question) => question.group))]).toEqual(["Testing", "Treatment", "Daily care", "Support"]);
  });
  it("matches only checklist questions to all three choices", () => {
    expect(matchingQuestions("baby", "testing", "starting").map((question) => question.id)).toEqual(["screen", "sweat", "record"]);
    expect(matchingQuestions("baby", "support", "ongoing").map((question) => question.id)).toEqual(["contact", "support"]);
  });
});