import { createFileRoute } from "@tanstack/react-router";
import { PublicDataPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/evidence-data")({
  head: () =>
    pageHead(
      "Public evidence data",
      "Inspect source dates, usage terms, fetched public metadata and unverified figures.",
    ),
  component: PublicDataPage,
});
