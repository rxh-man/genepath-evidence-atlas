import { createFileRoute } from "@tanstack/react-router";
import { ArchitecturePage } from "@/components/genepath/addendum";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/architecture")({ head: () => pageHead("GENEPATH architecture", "Layered design of GENEPATH."), component: ArchitecturePage });
