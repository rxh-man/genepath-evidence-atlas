import type { InputVariant, ParsedInput } from "./input-matching";

export type ClinVarLookupRecord = {
  accession: string;
  gene: string;
  name: string;
  classification: string;
  review_status: string;
  chromosome: string;
  position_grch38: string;
  ref: string;
  alt: string;
  last_evaluated: string;
};

export type ClinVarLookup = {
  source: string;
  sourceUrl: string;
  release: string;
  accessed: string;
  assembly: string;
  scope: string;
  records: ClinVarLookupRecord[];
};

export type VariantComparison = {
  inputIndex: number;
  variant: InputVariant;
  explanation: string;
  exactMatches: ClinVarLookupRecord[];
  sameCoordinateDifferentAllele: number;
};

export function normaliseChromosome(value: string) {
  return value.trim().replace(/^chr/i, "").toUpperCase();
}

export function explainSequenceChange(variant: InputVariant) {
  const location = `chromosome ${variant.chromosome}, position ${variant.position}${variant.assembly ? ` (${variant.assembly})` : ""}`;
  let change = "The reference and alternate alleles have the same length";
  if (variant.reference.length === 1 && variant.alternate.length === 1) change = "This is a single-base substitution in the VCF notation";
  else if (variant.reference.length > variant.alternate.length) change = "The reference allele is longer than the alternate allele in the VCF notation";
  else if (variant.reference.length < variant.alternate.length) change = "The alternate allele is longer than the reference allele in the VCF notation";
  return `${change}: ${variant.reference} → ${variant.alternate} at ${location}. This describes the sequence notation, not its effect in a person.`;
}

export function compareVariants(variants: InputVariant[], records: ClinVarLookupRecord[]): VariantComparison[] {
  const exact = new Map<string, ClinVarLookupRecord[]>();
  const coordinates = new Map<string, number>();
  for (const record of records) {
    if (!record.position_grch38 || !record.ref || !record.alt) continue;
    const coordinate = `${normaliseChromosome(record.chromosome)}:${record.position_grch38}`;
    coordinates.set(coordinate, (coordinates.get(coordinate) ?? 0) + 1);
    const key = `${coordinate}:${record.ref.toUpperCase()}:${record.alt.toUpperCase()}`;
    exact.set(key, [...(exact.get(key) ?? []), record]);
  }
  return variants.map((variant, inputIndex) => {
    const coordinate = `${normaliseChromosome(variant.chromosome)}:${variant.position}`;
    const key = `${coordinate}:${variant.reference.toUpperCase()}:${variant.alternate.toUpperCase()}`;
    const assemblyCompatible = variant.assembly === "GRCh38";
    return {
      inputIndex,
      variant,
      explanation: explainSequenceChange(variant),
      exactMatches: assemblyCompatible ? exact.get(key) ?? [] : [],
      sameCoordinateDifferentAllele: assemblyCompatible ? coordinates.get(coordinate) ?? 0 : 0,
    };
  });
}

export function comparisonCsv(comparisons: VariantComparison[]) {
  const header = ["input_row", "chromosome", "position", "reference", "alternate", "exact_match_count", "clinvar_accession", "gene", "source_name", "source_classification", "review_status", "last_evaluated"];
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const rows: (string | number)[][] = [header];
  for (const comparison of comparisons) {
    const v = comparison.variant;
    const base = [comparison.inputIndex + 1, v.chromosome, v.position, v.reference, v.alternate, comparison.exactMatches.length];
    if (!comparison.exactMatches.length) rows.push([...base, "", "", "", "", "", ""]);
    for (const match of comparison.exactMatches) rows.push([...base, match.accession, match.gene, match.name, match.classification, match.review_status, match.last_evaluated]);
  }
  return rows.map((row) => row.map(escape).join(",")).join("\n") + "\n";
}

export function genotypeAltCount(genotype: string | undefined) {
  if (!genotype || genotype.includes(".")) return null;
  const alleles = genotype.split(/[/|]/);
  if (!alleles.length || alleles.some((allele) => !/^\d+$/.test(allele))) return null;
  return alleles.filter((allele) => Number(allele) > 0).length;
}

export function carrierNewbornLinks(parsed: ParsedInput) {
  if (parsed.sampleCount < 3) return [];
  return parsed.variants.map((variant, index) => ({
    index,
    variant,
    parentA: genotypeAltCount(variant.genotypes?.[0]),
    parentB: genotypeAltCount(variant.genotypes?.[1]),
    newborn: genotypeAltCount(variant.genotypes?.[2]),
  }));
}
