import { REVIEW_CHECKS } from "@/lib/genepath/cf-rules";

export const OWLS = [
  { id: "mariam", name: "Mariam", prop: "ribbon", skill: "GENEPATH case builder", version: "0.1.0", licence: "MIT", role: "Builds the case from the chosen sample." },
  { id: "nour", name: "Nour", prop: "lens", skill: "variant-annotation", version: "0.1.0", licence: "MIT", role: "Reads the variant and its position." },
  { id: "layla", name: "Layla", prop: "pen", skill: "clinical-variant-reporter", version: "0.1.0", licence: "MIT", role: "Applies the evidence rules and shows what was withheld." },
  { id: "omar", name: "Omar", prop: "pill", skill: "clinpgx", version: "0.1.0", licence: "MIT", role: "Looks up medicine facts; each of the three facts is its own row." },
  { id: "huda", name: "Huda", prop: "papers", skill: "pubmed-summariser", version: "0.2.0", licence: "MIT", role: "Gathers gene-level literature; labels it \"not variant-matched\"." },
  { id: "yusuf", name: "Yusuf", prop: "clipboard", skill: "GENEPATH checker", version: "0.1.0", licence: "MIT", role: "Checks the wording against the rules." },
  { id: "zain", name: "Zain", prop: "quill", skill: "GENEPATH writer", version: "0.1.0", licence: "MIT", role: "Writes the family explanation after release." },
] as const;
export type OwlStatus = "Engine executed" | "Recorded cache read" | "Not run" | "Withheld";
export function owlLine(o: (typeof OWLS)[number]) {
  return `${o.name} is software step ${o.skill}, version ${o.version}, ${o.licence}.`;
}
export function owlStatus(id: string, engineRan: boolean, released: boolean): OwlStatus {
  if (id === "nour") return "Not run";
  if (id === "layla") return engineRan ? "Engine executed" : "Withheld";
  if (id === "omar") return "Recorded cache read";
  if (id === "zain") return released ? "Engine executed" : "Withheld";
  return "Engine executed";
}
export const OWL_REASON: Record<string, string> = {
  nour: "does not run on Windows yet; GENEPATH parsed saved source fields instead.",
  omar: "read from the recorded ClinPGx cache, not a new run.",
  huda: "gene-level searches only, not variant-matched.",
};
export const GATES = REVIEW_CHECKS;
export const MATCH_SENTENCE = "The match score measures similarity to known records. It is not the chance of having a condition.";
export const SHUFFLE_MS = 1500;
export function sampleLabel(_index: number, _total: number, accession: string) {
  return `Simulated input, built from a public record · accession ${accession}`;
}

export type Knowledge = { id: string; topic: string; age_band: string; treatment_stage: string; text: string; source_name: string; source_url: string; source_year: string; accessed: string; licence: string; status: string };
export function itemStatus(item: Knowledge) {
  return item.status === "Verified" && item.licence && item.source_url ? "Verified" : "Awaiting source";
}
export function sourcedFact(item: Knowledge) {
  return itemStatus(item) === "Verified" && /^https:\/\//.test(item.source_url) &&
    Boolean(item.text && item.source_name && item.source_year && item.accessed) &&
    !/\bdiagnos(?:is|e|ed|tic)\b/i.test(item.text);
}
const CF_TOPICS = [
  ["condition", "What CF is"],
  ["genetics", "The CFTR gene"],
  ["gene-basics", "Genes and variants"],
  ["tests", "Newborn screening and sweat testing"],
  ["genetic-tests", "Genetic tests and their limits"],
  ["classification", "Variant classifications: uncertainty"],
  ["treatment", "Medicine classes"],
  ["life", "Questions at different life stages"],
] as const;
export function cfTopics(items: Knowledge[]) {
  return CF_TOPICS.map(([id, title]) => ({ id, title, facts: items.filter((item) => (item.topic === id || (id === "tests" && item.topic === "screening")) && sourcedFact(item)).slice(0, 4) }))
    .filter((topic) => topic.facts.length >= 2);
}
const FAMILY_CHAPTERS = [
  { id: "condition", title: "What cystic fibrosis is", ids: ["mlp-08", "mlp-09", "mlp-10", "mlp-12"] },
  { id: "gene", title: "The CFTR gene in plain words", ids: ["mlp-01", "mlp-02", "mlp-03", "mlp-04"] },
  { id: "inheritance", title: "How CF is passed on (inheritance)", ids: ["family-20261206-01", "family-20261206-02"] },
  { id: "testing", title: "How CF is tested: newborn screening, sweat test and genetic test", ids: ["family-20261206-13", "checked-20261206-05", "checked-20261206-07", "checked-20261206-09"] },
  { id: "treatment", title: "Treatments: what each medicine class targets", ids: ["family-20261206-05", "family-20261206-06", "family-20261206-07", "family-20261206-08"] },
  { id: "life", title: "Living with CF: newborn, child, teenager and adult", ids: ["family-20261206-09", "family-20261206-10", "family-20261206-11", "family-20261206-12"] },
] as const;
export function familyChapters(items: Knowledge[]) {
  return FAMILY_CHAPTERS.map((chapter) => ({ ...chapter, facts: chapter.ids.flatMap((id) => {
    const item = items.find((candidate) => candidate.id === id && sourcedFact(candidate));
    return item ? [item] : [];
  }) })).filter((chapter) => chapter.facts.length >= 2);
}
export const PERSONAL_REPLY = "Please do not share personal or medical details here. This tool answers general questions only.";
export const CARE_TEAM_REPLY = "This needs your care team. Here is what to ask them.";
export const NO_ANSWER = "No matching verified passage yet";
const personal = /\b(my (son|daughter|child|baby)('s)? (name|is called)|named [A-Z]|born on|date of birth|\bdob\b|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}|(his|her|their|my child's|our) (test )?results?|sweat (chloride )?(was|of) \d|mmol)/i;
const careTeam = /\b(dose|dosing|dosage|mg\b|how much|which (medicine|treatment|drug)|should (he|she|we|my)|will (he|she|my)|predict|prognosis|life expectancy|start (him|her) on)\b/i;
export type AskResult = { kind: "personal" | "care-team" | "answer" | "none"; text: string; items: Knowledge[]; question?: string; closestSource?: Knowledge };
export function routeQuestion(q: string, items: Knowledge[], age: string, stage: string): AskResult {
  if (personal.test(q)) return { kind: "personal", text: PERSONAL_REPLY, items: [] };
  const stop = new Set(["what", "does", "that", "this", "with", "from", "have", "about", "when", "which", "there", "their", "they", "happen", "mean", "result", "results"]);
  const words = (q.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !stop.has(w));
  const score = (i: Knowledge) => words.filter((w) => i.text.toLowerCase().includes(w)).length;
  const fits = (i: Knowledge) => (age === "all" || i.age_band === age || i.age_band === "all") && (stage === "all" || i.treatment_stage === stage || i.treatment_stage === "all");
  const hits = items.filter((i) => fits(i) && words.some((w) => i.text.toLowerCase().includes(w) || i.topic.toLowerCase().includes(w)));
  const question = hits[0]?.text ?? "What does this mean for our family, and who can explain it?";
  if (careTeam.test(q)) return { kind: "care-team", text: CARE_TEAM_REPLY, items: [], question: "Can you explain the options and what they would mean for our child?" };
  const topicMatches = (item: Knowledge) => {
    if (/newborn|screening/i.test(q)) return /newborn screening|screening/i.test(item.text);
    if (/sweat\s+test/i.test(q)) return /sweat\s+test/i.test(item.text);
    return true;
  };
  const verified = hits.filter((i) => itemStatus(i) === "Verified" && topicMatches(i)).sort((a, b) => score(b) - score(a)).slice(0, 2);
  if (verified.length) return { kind: "answer", text: verified.map((i) => i.text).join(" "), items: verified };
  const closestSource = [...hits, ...items].find((item) => item.source_url);
  return { kind: "none", text: NO_ANSWER, items: [], question: hits.find((i) => itemStatus(i) !== "Verified")?.text ?? question, ...(closestSource ? { closestSource } : {}) };
}
export const PDF_SECTIONS = ["Cover", "What was looked at", "How it was checked", "Clinician review record", "Verified and not verified", "Accuracy and limits", "Questions for the care team", "Glossary", "Disclaimer"] as const;
export const ACCURACY = "Accuracy of this matching has not been measured on held-out data.";
export const DISCLAIMER = "This report explains public records. It does not diagnose, recommend treatment or replace the care team.";
