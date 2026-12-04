import { createFileRoute } from "@tanstack/react-router";
import { StoryPage } from "@/components/genepath/input-page";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/story")({
  ssr: false,
  head: () => pageHead(
    "Family-first genetic evidence story",
    "Follow the gene, the exact change, the closest public record, unknowns and questions for the clinic.",
  ),
  component: StoryPage,
});
