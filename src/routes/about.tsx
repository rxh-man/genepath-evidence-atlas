import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/genepath/public-pages";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "The hospital path",
      "How a reviewed GENEPATH hospital pilot would keep records inside the hospital network.",
    ),
  component: AboutPage,
});
