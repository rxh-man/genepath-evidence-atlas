import stories from "@/lib/genepath/samples.json";
import inputLibrary from "@/lib/genepath/input-library.json";
import missingFields from "@/lib/genepath/story-missing-fields.json";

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
    const savedMissing = (missingFields as Record<string, string[]>)[sample.accession];
    if (savedMissing?.length) {
      unavailableReason = `Simulated input cannot be built: the public record lacks ${savedMissing.join(", ")}. No fields were invented.`;
    } else if (!candidate) {
      unavailableReason = "Simulated input cannot be built: coordinate and allele fields are not available in the saved matching subset.";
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

export function filterStories(search: string, condition: string) {
  const query = search.trim().toLowerCase();
  return storyInputs.filter(({ sample }) =>
    (condition === "all" || sample.condition === condition) &&
    `${sample.gene} ${sample.condition} ${sample.classification} ${sample.accession} ${sample.name}`.toLowerCase().includes(query));
}

export const INPUT_COUNT_LINE = `${storyInputs.filter((story) => story.input).length} of ${storyInputs.length} stories can be built as simulated inputs. ${storyInputs.filter((story) => !story.input).length} cannot, because the public record lacks a chromosome, position, reference or alternate allele.`;
