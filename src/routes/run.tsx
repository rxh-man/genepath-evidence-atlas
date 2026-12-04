import { createFileRoute } from "@tanstack/react-router";
import { WalkthroughPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/run")({
  head: () =>
    pageHead(
      "Follow the evidence",
      "Explore seven transparent steps in the GENEPATH public-record pipeline.",
    ),
  component: WalkthroughPage,
});
