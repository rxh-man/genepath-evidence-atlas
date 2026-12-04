import { createFileRoute } from "@tanstack/react-router";
import { SampleStory } from "@/components/genepath/sample-pages";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/samples_/$accession")({
  ssr: false,
  head: ({ params }) => pageHead(`Evidence story ${params.accession}`, `Follow the public record, gene, change, agents and evidence for ClinVar accession ${params.accession}.`),
  component: StoryRoute,
});
function StoryRoute() {
  const { accession } = Route.useParams();
  return <SampleStory accession={accession} />;
}