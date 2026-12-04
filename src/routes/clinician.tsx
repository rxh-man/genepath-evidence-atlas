import { createFileRoute } from "@tanstack/react-router";
import { ClinicianPage } from "@/components/genepath/reports";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/clinician")({
  head: () =>
    pageHead("Clinician review", "Review gaps first and sign off the fictional GENEPATH run."),
  component: ClinicianPage,
});
