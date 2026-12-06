import { createFileRoute } from "@tanstack/react-router";
import { BusinessPage } from "@/components/genepath/business-page";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/business")({
  head: () => pageHead(
    "How this could become a service",
    "GENEPATH service hypotheses, planned review workflow and unresolved requirements before any patient use.",
  ),
  component: BusinessPage,
});