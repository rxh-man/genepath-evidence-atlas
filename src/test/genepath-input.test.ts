import { describe, expect, it } from "vitest";
import library from "@/lib/genepath/input-library.json";
import research from "@/lib/genepath/research.json";
import A from "@/lib/genepath/profiles/result_A.json";
import { MATCH_SENTENCE, parseVcf, rankMatches, scoreCandidate, type Candidate, type InputVariant } from "@/lib/genepath/input-matching";

const validVcf = library.simulatedInputs[0]?.vcf ?? "";

describe("Transient variant input rules", () => {
  it("reports one sample and absent read counts in a generated input", () => {
    const parsed = parseVcf(validVcf);
    expect(parsed.sampleCount).toBe(1);
    expect(parsed.variantCount).toBe(1);
    expect(parsed.readCountsPresent).toBe(false);
    expect(parsed.unavailableSteps).toContain("The read-count audit cannot run because numeric AD read counts are absent.");
  });
  it("reports two samples and detects numeric AD read counts", () => {
    const text = "##fileformat=VCFv4.2\n##assembly=GRCh38\n#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tONE\tTWO\n7\t117611759\t.\tT\tC\t.\t.\tGENEINFO=CFTR\tGT:AD\t0/1:20,10\t0/0:30,0\n";
    const parsed = parseVcf(text);
    expect(parsed.sampleCount).toBe(2);
    expect(parsed.readCountsPresent).toBe(true);
  });
  it("stops a malformed file before matching", () => {
    expect(() => parseVcf("not a variant file")).toThrow("The VCF version header is missing. Processing stopped before matching.");
  });
  it("scores two matched features as exactly 50 percent", () => {
    const parsed = parseVcf(validVcf);
    const candidate = library.candidates.find((item) => item.accession === parsed.variant.sourceAccession) as Candidate;
    const match = scoreCandidate(parsed.variant, candidate);
    expect(match.matchedCount).toBe(2);
    expect(match.score).toBe(50);
    expect(match.features.find((item) => item.id === "symptoms")?.status).toBe("Not established");
    expect(MATCH_SENTENCE).toBe("The match score measures similarity to known records. It is not the chance of having a condition.");
  });
  it("shows the nearest record but declares no close match below 50 percent", () => {
    const variant: InputVariant = { chromosome: "1", position: 12345, reference: "A", alternate: "G", gene: "BRCA1", assembly: "GRCh38", symptoms: [], sourceAccession: null };
    const result = rankMatches(variant);
    expect(result.matches).toHaveLength(3);
    expect(result.matches[0]?.score).toBe(0);
    expect(result.hasCloseMatch).toBe(false);
  });
  it("builds every simulated input from a named public accession", () => {
    expect(library.simulatedInputs.length).toBe(91);
    for (const input of library.simulatedInputs) {
      expect(input.label).toBe("simulated input");
      expect(input.sourceAccessions).toHaveLength(1);
      expect(library.candidates.some((candidate) => candidate.accession === input.sourceAccessions[0])).toBe(true);
    }
  });
  it("labels only the classification engine as a ClawBio run in each sample log", () => {
    for (const agent of A.runLog.agents) {
      const clawTools = agent.tools.filter((tool) => tool.url?.includes("clawbio.ai"));
      if (agent.id === "classification") expect(clawTools.map((tool) => tool.name)).toEqual(["clinical-variant-reporter"]);
      else expect(clawTools).toEqual([]);
    }
  });
  it("records four completed research-summariser runs with measured durations", () => {
    expect(research.runs.map((run) => run.gene)).toEqual(["CFTR", "PAH", "SMN1", "DMD"]);
    for (const run of research.runs) {
      expect(run.skill).toBe("pubmed-summariser");
      expect(run.version).toBe("0.2.0");
      expect(run.licence).toBe("MIT");
      expect(run.durationMs).toBeGreaterThan(0);
    }
  });
});
