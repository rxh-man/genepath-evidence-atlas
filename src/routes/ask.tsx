import { createFileRoute } from "@tanstack/react-router";
import { AskPage } from "@/components/genepath/addendum";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/ask")({ head: () => pageHead("Parent assistant", "General CF questions answered only from verified sources."), component: AskPage });
