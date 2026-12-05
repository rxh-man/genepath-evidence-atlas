export const CHAT_NOTE = "This chat stores nothing and is not medical advice.";
export const HOME_STEPS = [
  ["Read the letters", "A sample is read by a lab and becomes a list of letters."],
  ["Find the spot", "The software finds which gene and which place the letters belong to."],
  ["Check the public records", "The change is compared with public records and what those records say."],
  ["A doctor checks it", "The clinician reviews the gaps and the sources before anything else happens."],
  ["The family gets a story", "A plain explanation, questions for the care team and a report."],
] as const;
export function libraryLine(n: number) {
  return `Our library has ${n} public records. ${n} is the exact number the pipeline counted from the ClinVar download.`;
}
const PAGE_Q: [string, string[]][] = [
  ["/family", ["What is cystic fibrosis?", "What does the CFTR gene do?"]],
  ["/story", ["What does the CFTR gene do?", "Why is mucus thick in cystic fibrosis?"]],
  ["/evidence", ["What is the CFTR protein?", "What does a chloride channel do?"]],
  ["/cf", ["What is cystic fibrosis?", "What digestive problems happen?"]],
  ["/clinician", ["What does the CFTR protein regulate?", "What are the lung problems?"]],
];
export function suggestionsFor(path: string) {
  return PAGE_Q.find(([p]) => path.startsWith(p))?.[1] ?? ["What is cystic fibrosis?", "What does the CFTR gene do?"];
}
