import { createFileRoute } from "@tanstack/react-router";
import { CfChecklistPage } from "@/components/genepath/cf-checklist";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/cf-checklist")({
  head: () => pageHead("CF family question checklist", "A temporary public-record question list for conversations about testing, treatment, daily care and family support."),
  component: CfChecklistPage,
});