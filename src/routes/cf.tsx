import { createFileRoute } from "@tanstack/react-router";
import { CfHubPage } from "@/components/genepath/addendum";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/cf")({ head: () => pageHead("Cystic fibrosis knowledge hub", "Plain-language CF topics with source status."), component: CfHubPage });
