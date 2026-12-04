import { createFileRoute } from "@tanstack/react-router";
import { WalkthroughPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/run")({
  ssr: false,
  head: () =>
    pageHead(
      "Follow the evidence",
      "Follow ten recorded agent stations and their ClawBio skills from a public genetic record to human review.",
    ),
  component: WalkthroughPage,
});
