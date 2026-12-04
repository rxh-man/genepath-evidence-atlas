import { createFileRoute } from "@tanstack/react-router";
import { CasesPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/cases")({
  head: () =>
    pageHead(
      "Public-record profiles",
      "Explore four independently selected public genetic records.",
    ),
  component: CasesPage,
});
