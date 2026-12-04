import { createFileRoute } from "@tanstack/react-router";
import { EvidencePage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/evidence")({
  head: () =>
    pageHead(
      "The evidence report",
      "Trace every public variant record, evidence gap and separate medicine fact.",
    ),
  component: EvidencePage,
});
