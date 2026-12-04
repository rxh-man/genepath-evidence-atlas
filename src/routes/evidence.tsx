import { createFileRoute } from "@tanstack/react-router";
import { EvidencePage } from "@/components/genepath/reports";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/evidence")({
  head: () =>
    pageHead(
      "The evidence report",
      "Trace every invented CFTR gene change, evidence gap and separate medicine fact.",
    ),
  component: EvidencePage,
});
