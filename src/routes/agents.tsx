import { createFileRoute } from "@tanstack/react-router";
import { AgentsPage } from "@/components/genepath/agents";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/agents")({
  head: () =>
    pageHead(
      "The evidence agents",
      "Explore ten recorded roles, fixed-rule decisions, real timings and file handoffs in GENEPATH.",
    ),
  component: AgentsPage,
});
