import { createFileRoute } from "@tanstack/react-router";
import { FamilyPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/family")({
  head: () =>
    pageHead(
      "The family story",
      "A reviewed plain-language explanation of a public-record genetic result.",
    ),
  component: FamilyPage,
});
