import { createFileRoute } from "@tanstack/react-router";
import { DownloadsPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/downloads")({
  head: () =>
    pageHead(
      "GENEPATH downloads",
      "Download four checked public-record results and challenge report.",
    ),
  component: DownloadsPage,
});
