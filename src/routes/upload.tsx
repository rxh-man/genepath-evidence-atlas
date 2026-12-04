import { createFileRoute } from "@tanstack/react-router";
import { UploadPage } from "@/components/genepath/input-page";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/upload")({
  ssr: false,
  head: () => pageHead(
    "Start with a variant input",
    "Validate a transient VCF in your browser or draw a public-record simulated input, then follow the family-first evidence story.",
  ),
  component: UploadPage,
});
