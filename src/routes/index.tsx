import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "GENEPATH: From genetic evidence to clearer answers",
      "A sourced, public-record genetic research demonstration for clinical teams and families.",
    ),
  component: HomePage,
});
