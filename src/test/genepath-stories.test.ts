import { describe, expect, it } from "vitest";
import { evidenceForAccession, stationIds } from "@/lib/genepath/story-types";
import { familyReleased } from "@/lib/genepath/profile-rules";
import library from "@/lib/genepath/samples.json";

describe("Public sample story boundaries", () => {
  it("keeps evidence tied to the selected accession", () => {
    const evidence = [{ accession: "VCV005039830.1", title: "A" }, { accession: "VCV005042834.1", title: "B" }];
    expect(evidenceForAccession(evidence, "VCV005039830.1")).toEqual([evidence[0]]);
  });
  it("does not release a second sample after the first sample was reviewed", () => {
    const review = { runId: "GP-VCV005039830.1-2026-12-04", reviewer: "Constructed clinician review" };
    expect(familyReleased(review, "GP-VCV005042834.1-2026-12-04")).toBe(false);
    expect(familyReleased(review, "GP-VCV005039830.1-2026-12-04")).toBe(true);
  });
  it("shows the ten stations in their required order", () => {
    expect(stationIds).toEqual(["orchestrator", "input", "annotation", "classification", "medicine", "case", "ranking", "checker", "writer", "sign-off"]);
  });
  it("shows the actual generated count rather than padding the library", () => {
    expect(library.count).toBe(100);
    expect(library.count).toBe(library.samples.length);
    expect(new Set(library.samples.map((sample) => sample.accession)).size).toBe(100);
  });
});