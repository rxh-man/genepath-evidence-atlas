import type { ReactNode } from "react";
import { Dna, FileSearch, MessagesSquare } from "lucide-react";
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

const steps = [
  {
    icon: Dna,
    title: "What the change is",
    text: "A variant is a difference in a genetic sequence. GENEPATH names the gene and position supplied in the input.",
  },
  {
    icon: FileSearch,
    title: "What is known and what is not",
    text: "Public records can state how a change was classified. Missing evidence, mismatches and unavailable checks stay visible.",
  },
  {
    icon: MessagesSquare,
    title: "What to ask the clinic",
    text: "Ask which record applies to the actual test, what remains uncertain and what information would help the clinical team explain it.",
  },
];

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
        </article>)}
      </div>
    </div>
  </section>;
}
