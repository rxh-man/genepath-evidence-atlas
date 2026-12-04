import { createFileRoute } from "@tanstack/react-router";
import { WalkthroughPage } from "@/components/genepath/walkthrough";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/run")({
  head: () =>
    pageHead(
      "Follow the evidence",
      "Explore seven transparent steps in the GENEPATH fictional-data pipeline.",
    ),
  component: WalkthroughPage,
});
