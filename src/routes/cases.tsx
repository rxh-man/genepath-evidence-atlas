import { createFileRoute } from "@tanstack/react-router";
import { CasesPage } from "@/components/genepath/secondary";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/cases")({
  head: () =>
    pageHead(
      "Fictional case connections",
      "Explore a network of invented cases linked by gene calls and symptom terms.",
    ),
  component: CasesPage,
});
