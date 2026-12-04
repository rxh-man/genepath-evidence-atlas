import { createFileRoute } from "@tanstack/react-router";
import { SamplesPage } from "@/components/genepath/sample-pages";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/samples")({
  head: () => pageHead("Public sample library", "Rule-selected ClinVar records for CFTR, PAH, SMN1 and DMD with accession-specific evidence stories."),
  component: SamplesPage,
});