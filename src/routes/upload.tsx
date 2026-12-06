import { createFileRoute } from "@tanstack/react-router";
import { UploadPage } from "@/components/genepath/input-page";
import { pageHead } from "@/components/genepath/shared";

function UploadRoute() {
  const search = Route.useSearch();
  return <UploadPage {...(search.accession ? { initialAccession: search.accession } : {})} />;
}

export const Route = createFileRoute("/upload")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { accession?: string } => typeof search["accession"] === "string" ? { accession: search["accession"] } : {},
  head: () => pageHead(
    "Start with a variant input",
    "Validate a transient VCF in your browser or draw a public-record simulated input, then follow the family-first evidence story.",
  ),
  component: UploadRoute,
});
