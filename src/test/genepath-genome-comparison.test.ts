import { describe, expect, it } from "vitest";
import libraryCount from "@/lib/genepath/library-count.json";
import lookup from "../../public/data/clinvar_lookup.json";
import fieldReport from "../../public/data/field-completeness.json";
import inputLibrary from "@/lib/genepath/input-library.json";
import { parseVcf } from "@/lib/genepath/input-matching";
import { compareVariants, comparisonCsv, carrierNewbornLinks, explainSequenceChange } from "@/lib/genepath/clinvar-comparison";

const validVcf = inputLibrary.simulatedInputs[0]?.vcf ?? "";

describe("Full saved ClinVar comparison", () => {
  it("contains all 18,900 saved four-gene records without changing the count", () => {
    expect(lookup.records).toHaveLength(libraryCount.records);
    expect(lookup.release).toBe("2026-11-30");
    expect(new Set(lookup.records.map((record) => record.gene))).toEqual(new Set(["CFTR", "PAH", "SMN1", "DMD"]));
  });

  it("finds the exact coordinate and both alleles for a generated input", () => {
    const parsed = parseVcf(validVcf);
    const accession = parsed.variant.sourceAccession;
    const result = compareVariants(parsed.variants, lookup.records)[0];
    const baseAccession = accession?.replace(/\..*$/, "");
    expect(result?.exactMatches.some((record) => record.accession === baseAccession)).toBe(true);
    expect(comparisonCsv(result ? [result] : [])).toContain(baseAccession);
  });

  it("does not call a different allele at the same position an exact match", () => {
    const parsed = parseVcf(validVcf);
    const changed = { ...parsed.variant, alternate: "N" };
    const result = compareVariants([changed], lookup.records)[0];
    expect(result?.exactMatches).toEqual([]);
    expect(result?.sameCoordinateDifferentAllele).toBeGreaterThan(0);
  });

  it("does not compare coordinates without the declared GRCh38 assembly", () => {
    const parsed = parseVcf(validVcf);
    const withoutAssembly = { ...parsed.variant, assembly: null };
    const wrongAssembly = { ...parsed.variant, assembly: "GRCh37" };
    expect(compareVariants([withoutAssembly], lookup.records)[0]?.exactMatches).toEqual([]);
    expect(compareVariants([wrongAssembly], lookup.records)[0]?.exactMatches).toEqual([]);
  });

  it("explains sequence notation without claiming a personal effect", () => {
    const explanation = explainSequenceChange(parseVcf(validVcf).variant);
    expect(explanation).toContain("VCF notation");
    expect(explanation).toContain("not its effect in a person");
  });

  it("reports no ancestry or nationality percentages from absent fields", () => {
    expect(fieldReport.ancestry.recordsWithAncestry).toBe(0);
    expect(fieldReport.ancestry.recordsWithNationality).toBe(0);
    expect(fieldReport.ancestry.status).toBe("Not available");
  });
});

describe("Constructed carrier and newborn cross-linking", () => {
  it("reads every sample genotype and links the exact variant row", async () => {
    const response = await import("node:fs/promises");
    const text = await response.readFile("public/data/constructed-carrier-newborn.vcf", "utf8");
    const parsed = parseVcf(text);
    expect(parsed.variantCount).toBe(2);
    const links = carrierNewbornLinks(parsed);
    expect(links).toHaveLength(2);
    expect(links[0]).toMatchObject({ parentA: 1, parentB: 0, newborn: 1 });
    expect(links[1]).toMatchObject({ parentA: 0, parentB: 1, newborn: 0 });
  });
});
