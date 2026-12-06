export const SELECTION_RULE = "Cases A, B, C and D are the first CFTR, PAH, SMN1 and DMD records in saved ClinVar search order.";
export const LIBRARY_SELECTION_RULE = "The saved pipeline takes the first 25 records per gene in saved ClinVar API order that match the exact gene, have a germline classification and at least one review star, then adds the fixed first DMD record excluded by that filter.";
export const LIBRARY_NOTE = "The full library is the saved ClinVar search output. Each record shows its accession number.";
export const DATASET_HEADLINE = "18,900+ public ClinVar records (four genes, GRCh38 snapshot, release 2026-11-30)";
export const DATASET_BREAKDOWN = "101 evidence stories and 91 complete simulated inputs are smaller working collections; 18,583 snapshot rows have usable position and allele fields.";
export const SECOND_CF_RULE = "Second CF case, chosen by this rule: the first CFTR record in the saved search order with a pathogenic or likely pathogenic classification and a known protein change, from the list F508del, then G551D. Shown only as a public-record example.";
export const REVIEW_CHECKS = ["Classification checked", "Three medicine facts checked", "Family wording checked for forbidden terms", "Ready for family sharing"] as const;
export function reviewComplete(checks: readonly boolean[]) {
  return checks.length === REVIEW_CHECKS.length && checks.every(Boolean);
}
export function secondCfRecord<T extends { gene: string; name: string; classification: string }>(records: readonly T[]) {
  for (const names of [["F508del", "Phe508del"], ["G551D", "Gly551Asp"]]) {
    const record = records.find((item) => item.gene === "CFTR" && /^(likely )?pathogenic$/i.test(item.classification) && names.some((name) => item.name.includes(name)));
    if (record) return record;
  }
  return null;
}
export type Question = { id: string; group: string; text: string; why: string; topic: string; stage: string; ages: string[]; source: string; year: string };
export const cfQuestions: Question[] = [
  { id: "screen", group: "Testing", text: "What does the newborn screening result mean?", why: "It separates an initial screening finding from follow-up testing.", topic: "testing", stage: "starting", ages: ["baby"], source: "Cystic Fibrosis Foundation newborn screening information", year: "year pending" },
  { id: "sweat", group: "Testing", text: "How is a sweat test arranged and explained?", why: "The team can explain the collection and the result together.", topic: "testing", stage: "starting", ages: ["baby", "child", "teen"], source: "Cystic Fibrosis Foundation sweat test information", year: "year pending" },
  { id: "record", group: "Testing", text: "What does this CFTR record tell us, and what is still unknown?", why: "A public record alone does not describe a child's health.", topic: "testing", stage: "any", ages: ["baby", "child", "teen"], source: "ClinVar", year: "2026" },
  { id: "options", group: "Treatment", text: "Which treatment questions fit the findings the team has checked?", why: "The discussion stays tied to reviewed findings rather than a public-record match.", topic: "treatment", stage: "planning", ages: ["baby", "child", "teen"], source: "Cystic Fibrosis Foundation care information", year: "year pending" },
  { id: "medicine", group: "Treatment", text: "Have the gene pair, named allele and medicine label been checked separately?", why: "These are three different evidence questions.", topic: "treatment", stage: "planning", ages: ["baby", "child", "teen"], source: "CPIC and the relevant medicine label", year: "year pending" },
  { id: "routine", group: "Daily care", text: "What daily-care topics can we discuss at the next visit?", why: "It gives the family space to ask about their routine.", topic: "daily", stage: "ongoing", ages: ["baby", "child", "teen"], source: "Cystic Fibrosis Foundation care information", year: "year pending" },
  { id: "school", group: "Daily care", text: "Who can help us discuss nursery or school arrangements?", why: "It identifies a contact for everyday practical questions.", topic: "daily", stage: "ongoing", ages: ["child", "teen"], source: "Cystic Fibrosis Foundation school information", year: "year pending" },
  { id: "contact", group: "Support", text: "Who can we contact when we have questions between visits?", why: "A named contact helps families find the right conversation.", topic: "support", stage: "any", ages: ["baby", "child", "teen"], source: "Local care team information", year: "year pending" },
  { id: "support", group: "Support", text: "What family support or language help is available?", why: "Families can ask for support that fits how they communicate.", topic: "support", stage: "any", ages: ["baby", "child", "teen"], source: "Local care team information", year: "year pending" },
  { id: "transition", group: "Support", text: "How can a young person take part in care conversations?", why: "It makes space for their own questions as they grow.", topic: "support", stage: "ongoing", ages: ["teen"], source: "Cystic Fibrosis Foundation transition information", year: "year pending" },
];
export function matchingQuestions(age: string, topic: string, stage: string) {
  return cfQuestions.filter((question) => (age === "all" || question.ages.includes(age)) && (topic === "all" || question.topic === topic) && (stage === "all" || question.stage === "any" || question.stage === stage));
}