import { createFileRoute } from "@tanstack/react-router";
import { AskPage } from "@/components/genepath/addendum";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/ask")({ head: () => pageHead("GENEPATH Conversational AI", "General CF questions answered only from verified sources."), component: AskPage });
