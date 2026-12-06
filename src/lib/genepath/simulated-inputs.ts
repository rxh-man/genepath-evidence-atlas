import stories from "@/lib/genepath/samples.json";
import inputLibrary from "@/lib/genepath/input-library.json";

export type StoryRecord = (typeof stories.samples)[number];
export type StoryInput = {
  sample: StoryRecord;
  input: (typeof inputLibrary.simulatedInputs)[number] | null;
  candidate: (typeof inputLibrary.candidates)[number] | null;
  unavailableReason: string | null;
};

export const storyInputs: StoryInput[] = stories.samples.map((sample) => {
  const input = inputLibrary.simulatedInputs.find((item) => item.sourceAccessions[0] === sample.accession) ?? null;
  const candidate = inputLibrary.candidates.find((item) => item.accession === sample.accession) ?? null;
  let unavailableReason: string | null = null;
  if (!input) {
    if (!candidate) {
      unavailableReason = "Simulated input cannot be built: this added fixed-case story has no complete GRCh38 coordinate and allele fields in the saved matching subset.";
    } else {
      const missing = [
        !candidate.chromosome ? "chromosome" : null,
        candidate.position === null ? "position" : null,
        !candidate.reference ? "reference allele" : null,
        !candidate.alternate ? "alternate allele" : null,
        !candidate.assembly ? "genome assembly" : null,
      ].filter((field): field is string => Boolean(field));
      unavailableReason = `Simulated input cannot be built: the public record lacks ${missing.join(", ")}. No fields were invented.`;
    }
  }
  return { sample, input, candidate, unavailableReason };
});

export function storyInputFor(accession: string) {
  return storyInputs.find((item) => item.sample.accession === accession) ?? null;
}
