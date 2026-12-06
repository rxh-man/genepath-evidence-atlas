import inputLibrary from "@/lib/genepath/input-library.json";

export const MATCH_SENTENCE = "The match score measures similarity to known records. It is not the chance of having a condition.";
export const CLOSE_MATCH_RULE = "A close match means at least two of the four features match, giving a score of 50% or more.";

export type Candidate = {
  accession: string;
  gene: string;
  name: string;
  classification: string;
  fetchedAt: string;
  url: string;
  chromosome: string | null;
  position: number | null;
  reference: string | null;
  alternate: string | null;
  assembly?: string | null;
  pathways: string[];
  pathwayStatus: string;
  symptoms: string[];
  symptomStatus: string;
};

export type InputVariant = {
  chromosome: string;
  position: number;
  reference: string;
  alternate: string;
  gene: string | null;
  assembly: string | null;
  symptoms: string[];
  sourceAccession: string | null;
  genotypes?: string[];
};

export type ParsedInput = {
  variant: InputVariant;
  variants: InputVariant[];
  variantCount: number;
  sampleCount: number;
  sampleNames: string[];
  readCountsPresent: boolean;
  unavailableSteps: string[];
};

export type MatchFeature = {
  id: "gene" | "position" | "pathway" | "symptoms";
  label: string;
  matched: boolean;
  status: "Matched" | "Different" | "Not established";
  detail: string;
};

export type MatchResult = {
  candidate: Candidate;
  features: MatchFeature[];
  matchedCount: number;
  score: number;
};

export const candidates = inputLibrary.candidates as Candidate[];
export const simulatedInputs = inputLibrary.simulatedInputs;

function normaliseChromosome(value: string) {
  return value.trim().replace(/^chr/i, "").toUpperCase();
}

function infoValue(info: string, key: string) {
  const entry = info.split(";").find((part) => part.startsWith(key + "="));
  return entry?.slice(key.length + 1) ?? null;
}

export function parseVcf(text: string): ParsedInput {
  if (!text.trim()) throw new Error("The file is empty. Choose a VCF file with at least one variant row.");
  if (text.length > 2_000_000) throw new Error("The file is larger than 2 MB. Processing stopped to keep this browser page responsive.");
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (!lines.some((line) => line.startsWith("##fileformat=VCFv4."))) {
    throw new Error("The VCF version header is missing. Processing stopped before matching.");
  }
  const headerLine = lines.find((line) => line.startsWith("#CHROM"));
  if (!headerLine) throw new Error("The #CHROM header is missing. Processing stopped before matching.");
  const header = headerLine.split("\t");
  if (header.length === 9) throw new Error("The file has a FORMAT column but no sample header. Processing stopped.");
  const sampleCount = Math.max(0, header.length - 9);
  const sampleNames = header.slice(9);
  const rows = lines.filter((line) => line && !line.startsWith("#"));
  if (!rows.length) throw new Error("No variant rows were found. Processing stopped before matching.");
  if (rows.length > 1000) throw new Error("The file has more than 1,000 variant rows. Processing stopped for this browser prototype.");
  const unavailableSteps: string[] = [];
  let readCountsPresent = false;
  const variants: InputVariant[] = rows.map((line, index) => {
    const columns = line.split("\t");
    if (columns.length < 8 || (sampleCount > 0 && columns.length < 9 + sampleCount)) {
      throw new Error(`Variant row ${index + 1} has too few tab-separated columns. Processing stopped.`);
    }
    const chromosome = columns[0] ?? "";
    const position = Number(columns[1]);
    const reference = columns[3] ?? "";
    const alternate = columns[4] ?? "";
    if (!/^[A-Za-z0-9]+$/.test(chromosome) || !Number.isSafeInteger(position) || position < 1 || !/^[ACGTN]+$/i.test(reference) || !/^[ACGTN]+$/i.test(alternate)) {
      throw new Error(`Variant row ${index + 1} needs a chromosome, positive position and explicit A, C, G, T or N bases. Processing stopped.`);
    }
    const info = columns[7] ?? "";
    const geneInfo = infoValue(info, "GENEINFO") ?? infoValue(info, "GENE");
    const gene = geneInfo?.split(/[,:|]/)[0]?.trim().toUpperCase() || null;
    const symptomInfo = infoValue(info, "SYMPTOMS");
    const symptoms = symptomInfo ? symptomInfo.split(",").map((item) => decodeURIComponent(item.replace(/\+/g, " ")).trim()).filter(Boolean) : [];
    const format = (columns[8] ?? "").split(":");
    const adIndex = format.indexOf("AD");
    const gtIndex = format.indexOf("GT");
    const sampleFields = Array.from({ length: sampleCount }, (_, sample) => (columns[9 + sample] ?? "").split(":"));
    if (adIndex >= 0) {
      for (const fields of sampleFields) {
        const ad = fields[adIndex];
        if (ad && /^[0-9]+(?:,[0-9]+)+$/.test(ad)) readCountsPresent = true;
      }
    }
    return {
      chromosome: normaliseChromosome(chromosome),
      position,
      reference: reference.toUpperCase(),
      alternate: alternate.toUpperCase(),
      gene,
      assembly: null,
      symptoms,
      sourceAccession: infoValue(info, "RECORD"),
      ...(gtIndex >= 0 ? { genotypes: sampleFields.map((fields) => fields[gtIndex] ?? ".") } : {}),
    };
  });
  const assemblyLine = lines.find((line) => line.startsWith("##assembly="));
  const assembly = assemblyLine?.slice("##assembly=".length).trim() || null;
  const first = variants[0];
  if (!first) throw new Error("No usable first variant was found. Processing stopped.");
  first.assembly = assembly;
  if (sampleCount === 0) unavailableSteps.push("Genotype checks cannot run because the VCF has no sample columns.");
  if (!readCountsPresent) unavailableSteps.push("The read-count audit cannot run because numeric AD read counts are absent.");
  if (!first.gene) unavailableSteps.push("Same-gene matching is not established because INFO/GENEINFO is absent.");
  if (!assembly) unavailableSteps.push("Position matching is not established because the genome assembly is absent.");
  if (!first.symptoms.length) unavailableSteps.push("Shared symptom matching cannot run because the input has no INFO/SYMPTOMS terms.");
  unavailableSteps.push("Source-verified pathway relationships are unavailable, so that feature cannot contribute a match.");
  unavailableSteps.push("variant-annotation does not run on Windows yet. Its CLI was not executed; only the supplied VCF fields were parsed.");
  for (const variant of variants) variant.assembly = assembly;
  if (rows.length > 1) unavailableSteps.push(`All ${rows.length} rows are checked against the complete saved four-gene ClinVar index. The nearest-record story still follows only the first row.`);
  return { variant: first, variants, variantCount: rows.length, sampleCount, sampleNames, readCountsPresent, unavailableSteps };
}

function feature(id: MatchFeature["id"], label: string, status: MatchFeature["status"], detail: string): MatchFeature {
  return { id, label, status, matched: status === "Matched", detail };
}

export function scoreCandidate(variant: InputVariant, candidate: Candidate): MatchResult {
  const features: MatchFeature[] = [];
  if (!variant.gene) {
    features.push(feature("gene", "Same gene", "Not established", "The input does not name a gene in INFO/GENEINFO."));
  } else if (variant.gene === candidate.gene) {
    features.push(feature("gene", "Same gene", "Matched", `The input and public record both name ${candidate.gene}.`));
  } else {
    features.push(feature("gene", "Same gene", "Different", `The input names ${variant.gene}; this record names ${candidate.gene}. A different gene can have a different role.`));
  }

  if (!variant.assembly || !candidate.assembly || candidate.position === null || !candidate.chromosome) {
    features.push(feature("position", "Same position", "Not established", "A declared genome assembly and complete source coordinate are needed before positions can be compared."));
  } else if (variant.assembly !== candidate.assembly) {
    features.push(feature("position", "Same position", "Different", `The input declares ${variant.assembly}; the public record uses ${candidate.assembly}. Coordinates from different builds are not treated as equal.`));
  } else if (variant.chromosome === normaliseChromosome(candidate.chromosome) && variant.position === candidate.position) {
    const alleleNote = variant.reference === candidate.reference && variant.alternate === candidate.alternate ? "The reference and alternate bases also match." : "The coordinate matches, but the supplied bases differ.";
    features.push(feature("position", "Same position", "Matched", `Both use ${candidate.assembly} chromosome ${variant.chromosome}, position ${variant.position}. ${alleleNote}`));
  } else {
    features.push(feature("position", "Same position", "Different", `The input is at chromosome ${variant.chromosome}, position ${variant.position}; this record is at chromosome ${normaliseChromosome(candidate.chromosome)}, position ${candidate.position}. A different coordinate describes a different change.`));
  }

  if (!variant.gene || !candidate.pathways.length) {
    features.push(feature("pathway", "Related genes in the same pathway", "Not established", candidate.pathwayStatus));
  } else {
    features.push(feature("pathway", "Related genes in the same pathway", "Not established", "No input pathway membership was supplied, so no shared pathway is asserted."));
  }

  if (!variant.symptoms.length || !candidate.symptoms.length) {
    features.push(feature("symptoms", "Shares symptom terms", "Not established", !variant.symptoms.length ? "The input has no symptom terms. Missing terms are not treated as an absence of symptoms." : candidate.symptomStatus));
  } else {
    const shared = variant.symptoms.filter((term) => candidate.symptoms.some((item) => item.toLowerCase() === term.toLowerCase()));
    features.push(shared.length ? feature("symptoms", "Shares symptom terms", "Matched", `Shared terms: ${shared.join(", ")}.`) : feature("symptoms", "Shares symptom terms", "Different", "No exact shared symptom terms were found. Different wording may still need clinical review."));
  }
  const matchedCount = features.filter((item) => item.matched).length;
  return { candidate, features, matchedCount, score: matchedCount * 25 };
}

export function rankMatches(variant: InputVariant) {
  const ranked = candidates.map((candidate) => scoreCandidate(variant, candidate)).sort((a, b) => b.score - a.score);
  const matches = ranked.slice(0, 3);
  return { matches, hasCloseMatch: (matches[0]?.score ?? 0) >= 50 };
}
