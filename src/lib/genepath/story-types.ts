export type GeneStory = {
  gene: {
    id: string;
    description: string;
    assembly_name: string;
    start: number;
    end: number;
    seq_region_name: string;
  } | null;
  consequences: string[];
  proteinRegion: string | null;
  sequenceContext: { reference: string; alternate: string; start: number } | null;
  care: {
    gene: string;
    status: string;
    reason: string;
    questions: string[];
    items: Array<{ text: string; sourceId: string; year: string; url: string }>;
  };
  evidence: {
    status: string;
    reason: string;
    papers: Array<{ title: string; year: string; sourceId: string; url: string; accession: string }>;
  };
  hpo: { status: string; reason: string };
};
export const stationIds = [
  "orchestrator", "input", "annotation", "classification", "medicine",
  "case", "ranking", "checker", "writer", "sign-off",
] as const;

export function evidenceForAccession<T extends { accession: string }>(items: T[], accession: string) {
  return items.filter((item) => item.accession === accession);
}