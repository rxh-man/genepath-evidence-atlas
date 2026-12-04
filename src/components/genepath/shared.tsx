export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | GENEPATH` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | GENEPATH` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
