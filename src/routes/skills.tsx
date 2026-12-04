import { createFileRoute } from "@tanstack/react-router";
import { SkillsPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/skills")({
  head: () =>
    pageHead(
      "ClawBio skills catalogue",
      "Explore the fetched ClawBio catalogue and actual execution status in GENEPATH.",
    ),
  component: SkillsPage,
});
