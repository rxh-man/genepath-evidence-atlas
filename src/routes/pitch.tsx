import { createFileRoute } from "@tanstack/react-router";
import { PitchPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/pitch")({
  head: () =>
    pageHead(
      "The GENEPATH pitch",
      "The story behind a precision-health prototype for clearer genetic explanations.",
    ),
  component: PitchPage,
});
