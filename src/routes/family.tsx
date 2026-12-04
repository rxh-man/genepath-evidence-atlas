import { createFileRoute } from "@tanstack/react-router";
import { FamilyPage } from "@/components/genepath/reports";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/family")({
  head: () =>
    pageHead(
      "The family story",
      "A reviewed plain-language explanation of a fictional CFTR result.",
    ),
  component: FamilyPage,
});
