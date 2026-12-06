import { describe, expect, it } from "vitest";
import snapshot from "@/lib/genepath/library-count.json";
import stories from "@/lib/genepath/samples.json";
import matching from "@/lib/genepath/input-library.json";

describe("Distinct public collections", () => {
  it("keeps the 18,900 snapshot records separate from the 18,583 usable rows", () => {
    expect(snapshot.records).toBe(18900);
    expect(snapshot.usable).toBe(18583);
    expect(snapshot.records - snapshot.usable).toBe(317);
  });
  it("keeps 101 stories, including the added first DMD record, separate from 100 matching candidates", () => {
    expect(stories.samples).toHaveLength(101);
    expect(matching.candidates).toHaveLength(100);
    const extra = stories.samples.filter((story) => !matching.candidates.some((candidate) => candidate.accession === story.accession));
    expect(extra.map((story) => story.accession)).toEqual(["VCV005043371.1"]);
    expect(extra[0]?.gene).toBe("DMD");
  });
  it("keeps the picker at 91 complete inputs without inventing nine missing records", () => {
    expect(matching.simulatedInputs).toHaveLength(91);
    expect(matching.candidates.length - matching.simulatedInputs.length).toBe(9);
    for (const input of matching.simulatedInputs) {
      const candidate = matching.candidates.find((record) => record.accession === input.sourceAccessions[0]);
      expect(candidate?.position).toBeGreaterThan(0);
      expect(candidate?.reference).toMatch(/^[ACGT]+$/);
      expect(candidate?.alternate).toMatch(/^[ACGT]+$/);
    }
  });
});