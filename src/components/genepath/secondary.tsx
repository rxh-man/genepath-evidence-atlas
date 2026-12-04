import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Download,
  FileJson2,
  FileText,
  FileCode2,
  ShieldCheck,
  Building2,
  Database,
  RotateCcw,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Pill, Notice, Eyebrow, SourceLink, result } from "./shared";
import { CaseNetwork } from "./visuals";
import skills from "@/lib/genepath/skills.json";
import gene from "@/lib/genepath/gene.json";
import clinvar from "@/lib/genepath/clinvar.json";
import pubmed from "@/lib/genepath/pubmed.json";
import { PublicationChart } from "./publication-chart";

const story = [
  [
    "The problem",
    "A genetic test returns codes, not explanations. Families wait, search online and find conflicting answers. Clinical teams have limited time to explain every gap. This project began with a family connection to cystic fibrosis, described here without any identifying details.",
  ],
  [
    "Where the result comes from",
    "A hospital genetic test produces a result file. This public demonstration uses a fictional file for a fictional child, containing six invented CFTR gene calls. Separate fictional examples outside CFTR are excluded from this report. No real patient file has been used.",
  ],
  [
    "What GENEPATH does",
    "It follows a visible path from input through annotation gaps, ClawBio evidence checks, medicine references and fictional case matching. A separate source checker reviews the result file. One checked result feeds a clinician view, a family story and an evidence report.",
  ],
  [
    "Who benefits",
    "Families get a plain-language account, the remaining unknowns and questions for the clinic. Clinical teams see gaps first and review before sharing. Hospitals can keep their own data inside their network. Researchers get structured outputs with source references. These are proposed benefits, not measured outcomes.",
  ],
  [
    "Why early matters",
    "GENEPATH does not replace newborn screening. It focuses on making a genetic result understandable once it arrives. The requested Cystic Fibrosis Foundation reference could not be read, so screening rates and outcome claims are not verified. No survival or life-expectancy improvement is asserted.",
  ],
  [
    "What is real, and what is not",
    "Real: the fixed fictional VCF is processed, the ClawBio classification engine and medicine query execute, an independent checker runs, and connected reports are produced. Not yet: full public variant annotation, a live hospital deployment, regulatory approval or real patient data.",
  ],
  [
    "The next conversation",
    "We welcome feedback on which part of the evidence journey matters most. A hospital pilot would need a signed agreement, consent, the required reviews and approved internal records. This public demo collects no feedback or personal information.",
  ],
];
export function PitchPage() {
  return (
    <>
      <PageHeading
        eyebrow="Agents for Precision Health"
        title="From a result to understanding."
        description="A research prototype built around cystic fibrosis, a family connection and a simple principle: evidence before conclusions."
      />
      <div className="container page-content pitch-grid">
        <aside className="pitch-sidebar">
          <strong>A clearer path.</strong>
          <p>
            Sidra Medicine
            <br />
            Doha, Qatar
            <br />5 &amp; 6 December 2026
          </p>
          <p className="mt-5">
            Track 1<br />
            Rare and paediatric disease
          </p>
          <p className="data-note mt-5">
            Event details supplied in the build brief, 2026. The event quiz and judging criteria
            were not supplied.
          </p>
          <Link className="text-link mt-6" to="/run">
            See the working demo
            <ArrowRight className="size-3" />
          </Link>
        </aside>
        <div>
          {story.map(([title, text], i) => (
            <section key={title} className="pitch-section">
              <Eyebrow>0{i + 1} / The story</Eyebrow>
              <h2>{title}</h2>
              <p>{text}</p>
              {i === 4 && (
                <a
                  href="https://www.cff.org/intro-cf/newborn-screening-cf"
                  target="_blank"
                  rel="noreferrer"
                  className="text-link mt-4"
                >
                  Cystic Fibrosis Foundation · access blocked, 2026
                  <ExternalLink className="size-3" />
                </a>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
export function CasesPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [reset, setReset] = useState(0);
  return (
    <>
      <PageHeading
        eyebrow="A fictional case library"
        title="Connections, not conclusions."
        description="Invented cases linked by a shared gene change or symptom term. Every case is fictional. Similarity here is not evidence of the same cause."
      />
      <div className="container page-content">
        <Notice>
          A hospital would replace these fictional cases with its own approved records. This public
          demo never contains real patient records.
        </Notice>
        <div className="toolbar mt-6">
          <div>
            <h2 className="text-lg font-medium">Fictional case network</h2>
            <p className="data-note mt-1">5 fictional cases · Fixed demo library, 2026</p>
          </div>
          <Button
            variant="outline"
            size="icon"
            title="Reset network positions"
            aria-label="Reset network positions"
            onClick={() => {
              setReset((i) => i + 1);
              setSelected(null);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
        <CaseNetwork key={reset} cases={result.cases} selected={selected} onSelect={setSelected} />
        <div className="network-legend">
          <span>
            <span className="legend-line" />
            Shared invented gene change
          </span>
          <span>
            <span className="legend-line faint" />
            Shared symptom term
          </span>
          <span>Fictional library, 2026. No clinical outcome asserted.</span>
        </div>
        <div className="case-grid">
          {result.cases.map((c) => (
            <article key={c.id} className="case-item">
              <div className="flex justify-between gap-3">
                <Pill tone="neutral">Fictional case</Pill>
                {selected === c.id && <Check className="size-4 text-primary" />}
              </div>
              <h3>
                {c.name} <span className="text-muted-foreground text-xs font-mono">{c.id}</span>
              </h3>
              <p>{c.note}</p>
              <p className="mt-3 font-mono">
                {c.variantIds.join(", ")}
                <br />
                {c.termIds.join(", ")}
              </p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
export function PublicDataPage() {
  return (
    <>
      <PageHeading
        eyebrow="Public references, traceable"
        title="The source behind the statement."
        description="Raw snapshots are retained separately from the processed website data. Fetched content is not automatically verified evidence, and unverified figures are withheld."
      />
      <div className="container page-content">
        <Notice>
          Collection date: {result.createdAt}. This is a scoped public-reference snapshot, not all
          available CFTR information. Invented alleles have no verified public record identity.
        </Notice>
        <section className="mt-9">
          <Eyebrow>Computed source summaries</Eyebrow>
          <div className="insight-grid">
            <article className="insight">
              <h3>CFTR records returned by ClinVar search</h3>
              <strong>{clinvar.esearchresult.count}</strong>
              <p>
                Count of search matches, not unique classifications. Computed from NCBI ClinVar
                E-utilities, {result.createdAt}. Query: CFTR[gene].
              </p>
              <p className="mt-3">
                <SourceLink id="clinvar" />
              </p>
            </article>
            <article className="insight">
              <h3>CFTR publication search</h3>
              <strong>{pubmed.esearchresult.count}</strong>
              <p>
                Count of PubMed search matches, not a medical conclusion. Computed from NCBI
                E-utilities, {result.createdAt}. Query: CFTR.
              </p>
              <p className="mt-3">
                <SourceLink id="pubmed" />
              </p>
            </article>
            <article className="insight">
              <h3>CFTR reference gene</h3>
              <strong className="text-xl!">{gene.id}</strong>
              <p>
                {gene.assembly_name} · chromosome {gene.seq_region_name}. Gene span{" "}
                {gene.start.toLocaleString()} to {gene.end.toLocaleString()}. Source: Ensembl REST,{" "}
                {result.createdAt}.
              </p>
              <p className="mt-3">
                <SourceLink id="ensembl" />
              </p>
            </article>
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-medium mb-5">What remains unverified</h2>
          <div className="table-wrap">
            <table className="skills-table">
              <thead>
                <tr>
                  <th>Requested figure</th>
                  <th>What was checked</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    "Records and disagreement per change",
                    "ClinVar CFTR gene search was fetched. Invented allele identities cannot be linked to public records.",
                  ],
                  [
                    "Population frequencies and rarity chart",
                    "gnomAD robots policy did not allow the selected page to be collected. No frequencies were guessed or charted.",
                  ],
                  [
                    "F508del / G551D medicine guidance",
                    "CPIC original link redirects to a JavaScript-only ClinPGx page. The actual ClinPGx query ran, but allele lists and source usage terms need verification.",
                  ],
                  [
                    "Public symptom coverage",
                    "The HPO ontology was fetched. The official gene association download succeeded after the original URL failed. Its licence remains unverified. Public coverage is withheld; demo match counts use a fictional mapping.",
                  ],
                  [
                    "Registry and CFTR2 figures",
                    "Landing pages were fetched. No registry values or CFTR2 allele data reused without verified terms.",
                  ],
                ].map(([name, checked]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{checked}</td>
                    <td>
                      <Pill tone="warning">Not verified</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <PublicationChart />
        <section className="mt-10">
          <h2 className="text-2xl font-medium">Source register</h2>
          <div className="source-list">
            {result.sources.map((s) => (
              <article key={s.id} className="source-row">
                <div>
                  <h3>{s.name}</h3>
                  <p>
                    Fetched / attempted: {s.fetchedAt}
                    <br />
                    {s.version}
                  </p>
                </div>
                <div>
                  <a className="source-url" href={s.url} target="_blank" rel="noreferrer">
                    {s.url} <ArrowUpRight className="inline size-3" />
                  </a>
                  <p>
                    <strong>Licence:</strong> {s.license}{" "}
                    <a
                      href={s.licenseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline"
                    >
                      Terms ↗
                    </a>
                  </p>
                  <p className="mt-2">{s.note}</p>
                </div>
                <Pill tone={s.status === "fetched" ? "teal" : "warning"}>
                  {s.status === "fetched" ? "Fetched" : "Unavailable"}
                </Pill>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
export function SkillsPage() {
  const [query, setQuery] = useState("");
  const filtered = skills.filter((s) =>
    (s.name + " " + s.purpose).toLowerCase().includes(query.toLowerCase()),
  );
  const used = new Map(result.skills.map((s) => [s.name, s]));
  return (
    <>
      <PageHeading
        eyebrow="Open-source foundations"
        title="Built with ClawBio."
        description="A fetched catalogue of accessible bioinformatics skills. GENEPATH credits the actual programs it uses and distinguishes execution from a planned step."
      >
        <a href="https://clawbio.ai" className="text-link" target="_blank" rel="noreferrer">
          Visit ClawBio
          <ArrowUpRight className="size-3" />
        </a>
      </PageHeading>
      <div className="container page-content">
        <Notice>
          Catalogue fetched {result.createdAt}, MIT licence verified in the repository. A catalogue
          entry alone does not demonstrate that a skill works. Unknown means not executed or
          independently verified here.
        </Notice>
        <div className="insight-grid">
          {result.skills.map((s) => (
            <article className="insight" key={s.name}>
              <Pill tone={s.status === "Not run" ? "warning" : "teal"}>{s.status}</Pill>
              <h3 className="mt-5 font-mono text-sm! break-words">{s.name}</h3>
              <p>{s.description}</p>
              <a
                className="text-link mt-4"
                href={`https://github.com/ClawBio/ClawBio/blob/bc233d45ab09613663dc57f10ba341e20bbbea56/skills/${s.name}/SKILL.md`}
                target="_blank"
                rel="noreferrer"
              >
                Skill instructions
                <ArrowUpRight className="size-3" />
              </a>
            </article>
          ))}
        </div>
        <div className="toolbar mt-10">
          <h2 className="text-lg font-medium">
            Full accessible catalogue{" "}
            <span className="text-muted-foreground text-xs font-mono">
              {filtered.length} / {skills.length} · computed from ClawBio, {result.createdAt}
            </span>
          </h2>
          <input
            className="search-input"
            aria-label="Search ClawBio skills"
            placeholder="Search skills by name or purpose"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="table-wrap">
          <table className="skills-table">
            <thead>
              <tr>
                <th>Skill / documentation</th>
                <th>Purpose, paraphrased</th>
                <th>Licence</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.name}>
                  <td>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.name}
                      <ExternalLink className="size-3 shrink-0" />
                    </a>
                    <p className="data-note mt-2">
                      {s.version} · {s.fetchedAt}
                    </p>
                  </td>
                  <td>{s.purpose}</td>
                  <td>{s.license}</td>
                  <td>
                    <Pill
                      tone={
                        used.get(s.name)?.status === "Engine executed" ||
                        used.get(s.name)?.status === "Executed"
                          ? "teal"
                          : "neutral"
                      }
                    >
                      {used.get(s.name)?.status ?? s.status}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-12 text-center text-muted-foreground text-sm">No matching skills.</p>
          )}
        </div>
      </div>
    </>
  );
}
export function AboutPage() {
  return (
    <>
      <PageHeading
        eyebrow="The hospital path"
        title="The data stays inside."
        description="The public website is a working fictional demonstration. A hospital deployment would keep its own results and case records within its own network."
      />
      <div className="container page-content">
        <Notice>
          This is not a live hospital system. Real use needs the required agreements, consent,
          clinical review and data protection review under Qatar's Personal Data Privacy Protection
          Law (PDPPL).
        </Notice>
        <div className="about-path">
          {[
            {
              icon: Database,
              title: "Public science comes in",
              text: "Reviewed public references are copied into the approved hospital environment, with versions, dates and usage terms attached.",
            },
            {
              icon: Building2,
              title: "Hospital records stay in",
              text: "Genetic files and approved past cases remain on the hospital network. Internal records replace the fictional case library.",
            },
            {
              icon: ShieldCheck,
              title: "People review the result",
              text: "A clinical team reviews the evidence and its gaps before any family explanation is released. A real approval process is not implemented here.",
            },
          ].map((s) => (
            <section key={s.title}>
              <s.icon className="size-8 text-primary" strokeWidth={1.2} />
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
        </div>
        <div className="pitch-grid">
          <aside className="pitch-sidebar">
            <strong>Evidence before conclusions.</strong>
            <p>
              Public demonstration now.
              <br />
              Reviewed hospital pilot later.
            </p>
            <Link className="text-link mt-6" to="/pitch">
              The full story
              <ArrowRight className="size-3" />
            </Link>
          </aside>
          <div>
            <section className="pitch-section">
              <h2>Why cystic fibrosis?</h2>
              <p>
                A family connection to cystic fibrosis motivated the team. No family or child is
                identified. CFTR is the scope of this prototype; it does not attempt to interpret
                the whole genome.
              </p>
            </section>
            <section className="pitch-section">
              <h2>What the prototype can demonstrate</h2>
              <p>
                GENEPATH processes a fixed fictional file, executes selected ClawBio code, retains
                public-source snapshots and builds connected report views. It highlights missing
                evidence instead of filling it in. These capabilities are not measured hospital
                outcomes.
              </p>
            </section>
            <section className="pitch-section">
              <h2>What a pilot would need</h2>
              <p>
                A signed agreement, a defined clinical scope, consent, data protection review,
                verified source licences and an approved internal review workflow. Hospital
                deployment and regulatory review have not happened.
              </p>
            </section>
            <section className="pitch-section">
              <h2>No personal data collected</h2>
              <p>
                No login, file upload, chat or contact form. The fictional sign-off uses a made-up
                clinician and lives only in the current viewing session. A page refresh resets it.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
export function DownloadsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Reproducible outputs"
        title="Take the evidence with you."
        description="The checked fictional results, fixed input and challenge report. Each file states what ran, where the references came from and what remains unverified."
      />
      <div className="container page-content">
        <Notice>
          All sample identifiers, gene calls and cases are fictional. The files contain no real
          patient data.
        </Notice>
        {[
          {
            name: "result.json",
            icon: FileJson2,
            path: "/downloads/result.json",
            text: "Structured fictional calls, rank reasons, separate medicine facts, source register and independent check.",
          },
          {
            name: "challenge-report.md",
            icon: FileText,
            path: "/downloads/challenge-report.md",
            text: "Executed steps, data sources, usage terms, missing evidence and limitations.",
          },
          {
            name: "demo.vcf",
            icon: FileCode2,
            path: "/downloads/demo.vcf",
            text: "The fixed six-row fictional input with invented alleles and read counts, 2026.",
          },
        ].map((f) => (
          <article key={f.name} className="download-row">
            <div className="download-identity">
              <f.icon strokeWidth={1.3} />
              <div>
                <h2>{f.name}</h2>
                <p>{f.text}</p>
                <p className="data-note mt-2">Generated {result.createdAt} · Synthetic demo only</p>
              </div>
            </div>
            <Button asChild variant="outline" size="icon">
              <a
                href={f.path}
                download
                aria-label={`Download ${f.name}`}
                title={`Download ${f.name}`}
              >
                <Download />
              </a>
            </Button>
          </article>
        ))}
        <section className="mt-10">
          <h2 className="text-xl font-medium mb-5">What is not displayed in the report</h2>
          {result.unrenderedFields.map((f) => (
            <p key={f} className="text-sm text-muted-foreground leading-7 mb-3">
              {f}
            </p>
          ))}
          <p className="data-note mt-6">
            Input SHA-256
            <br />
            <span className="break-all">{result.input.sha256}</span>
          </p>
        </section>
        <section className="mt-10">
          <h2 className="text-xl font-medium mb-5">Current limits</h2>
          <ul className="list-disc pl-4 text-sm text-muted-foreground leading-8">
            {result.limitations.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
