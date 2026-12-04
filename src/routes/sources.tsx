import { createFileRoute } from "@tanstack/react-router";
import { SourcesPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/sources")({
  head: () =>
    pageHead(
      "Qatar-first source register",
      "Checked Qatar institutions and public references with exact claim-level verification and source limitations.",
    ),
  component: SourcesPage,
});
