import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Dna, FileSearch, MessagesSquare } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function Glossary({ term, definition, children }: { term: string; definition: string; children?: ReactNode }) {
  return <TooltipProvider delayDuration={150}>
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="glossary-term" aria-label={`${term}: ${definition}`}>{children ?? term}</span>
      </TooltipTrigger>
      <TooltipContent side="top" className="glossary-tooltip">{definition}</TooltipContent>
    </Tooltip>
  </TooltipProvider>;
}

export const CLINIC_QUESTIONS = [
  "Which record applies to the actual test?",
  "Is the record for the same genome build and position?",
  "Which parts are still uncertain?",
] as const;

const steps = [
  {
    icon: Dna,
    title: "What the change is",
    text: "A variant is a difference in the genetic text from the usual version. A gene is the part of that text that is read. A variant can be common and harmless, or it can affect how a gene works.",
    more: "A record gives the position on the chromosome, the letters that changed, and a classification. The classification is one source's view, not a diagnosis.",
  },
  {
    icon: FileSearch,
    title: "What is known and what is not",
    text: "Public records say how a change was classified, when it was checked, and how many submitters agree. They do not say what the change means for a particular person.",
    more: "Missing information can include a full test result, symptoms and family history. The app marks each point as verified or not yet verified.",
  },
  {
    icon: MessagesSquare,
    title: "What to ask the clinic",
    text: "Which record applies to the actual test? Is the record for the same genome build and position? Which parts are still uncertain?",
    more: "What information would change the explanation? When should the classification be checked again?",
  },
];

export const WORDS_USED = [
  ["Variant", "A variant is a difference in genetic text from the usual version."],
  ["Gene", "A gene is a part of genetic text that is read."],
  ["Chromosome", "A chromosome is a long package of genetic text inside a cell."],
  ["ClinVar", "ClinVar is a public archive of reports about genetic variants and their reported relationships to conditions."],
  ["Accession number", "An accession number is the unique identifier for a saved public record."],
  ["Classification", "A classification is a source's wording for what is reported about a variant."],
  ["Pathogenic", "Pathogenic is a ClinVar classification used when submitters report evidence linking a variant to a condition."],
  ["Likely benign", "Likely benign is a ClinVar classification used when submitters report that a variant is probably not linked to a condition."],
  ["Uncertain significance", "Uncertain significance means the available evidence does not settle the classification."],
  ["Review status", "Review status describes the submitter agreement and review information attached to a ClinVar record."],
] as const;

export function WordsUsedHere() {
  return <section className="words-used" aria-labelledby="words-used-title">
    <h3 id="words-used-title">Words used here</h3>
    <dl>{WORDS_USED.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl>
  </section>;
}

export function FamilyHelpSection() {
  return <section className="family-help" aria-labelledby="family-help-title">
    <div className="container">
      <div className="eyebrow">A clear place to begin</div>
      <h2 id="family-help-title">How this helps your family</h2>
      <div className="family-help-grid">
        {steps.map((step, index) => <article key={step.title}>
          <div className="family-help-number">0{index + 1}</div>
          <step.icon className="size-6 text-primary" strokeWidth={1.4} />
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          <details><summary>Read more</summary><p>{step.more}</p></details>
        </article>)}
      </div>
      <WordsUsedHere />
    </div>
  </section>;
}

export function AppLimits() {
  return <section className="care-section app-limits" aria-labelledby="app-limits-title">
    <h2 id="app-limits-title">What this app will not do</h2>
    <ul><li>No diagnosis.</li><li>No dosing.</li><li>No treatment advice.</li><li>No real patient data.</li><li>No storage of uploaded files.</li></ul>
    <Link className="text-link" to="/about">Read the data and evidence boundaries<ArrowUpRight className="size-3" /></Link>
  </section>;
}
