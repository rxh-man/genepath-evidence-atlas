import { createFileRoute } from "@tanstack/react-router";
import { ReportTemplate } from "@/components/genepath/report-template";
import { pageHead } from "@/components/genepath/shared";
export const Route = createFileRoute("/report")({ head: () => pageHead("Family report template", "A printable report for the selected public record, with charts from the ClinVar library."), component: ReportTemplate });
