import { ArrowUpRight } from "lucide-react";
import type { StoryInput } from "@/lib/genepath/simulated-inputs";

export function SimulatedRecordCard({ story }: { story: StoryInput }) {
  const { sample, candidate, unavailableReason } = story;
  return <section className="simulated-record" aria-labelledby={`raw-${sample.accession}`}>
    <div className="eyebrow">Simulated input, built from a public record</div>
    <h2 id={`raw-${sample.accession}`}>{sample.gene} · {sample.accession}</h2>
    {unavailableReason && <p className="notice warning" role="alert">{unavailableReason}</p>}
    <dl className="raw-record-grid">
      <div><dt>Accession</dt><dd>{sample.accession}</dd></div>
      <div><dt>Gene</dt><dd>{sample.gene}</dd></div>
      <div><dt>Change</dt><dd>{sample.name}</dd></div>
      <div><dt>Classification</dt><dd>{sample.classification}</dd></div>
      <div><dt>Review status</dt><dd>{sample.reviewStatus} · {sample.reviewStars} stars</dd></div>
      <div><dt>Fetch date</dt><dd>{sample.fetchedAt}</dd></div>
    </dl>
    <a className="text-link" href={sample.url} target="_blank" rel="noreferrer">View raw record<ArrowUpRight className="size-3" /></a>
    <details className="raw-json"><summary>Show raw JSON</summary><pre>{JSON.stringify({ publicRecord: sample, matchingFields: candidate }, null, 2)}</pre></details>
  </section>;
}
