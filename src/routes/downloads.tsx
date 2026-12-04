import { createFileRoute } from "@tanstack/react-router";
import { DownloadsPage } from "@/components/genepath/secondary";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/downloads")({
  head: () =>
    pageHead(
      "GENEPATH downloads",
      "Download checked fictional results, the synthetic VCF and challenge report.",
    ),
  component: DownloadsPage,
});
