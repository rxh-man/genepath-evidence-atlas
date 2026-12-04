import { ArrowUpRight } from "lucide-react";
import { FactButton } from "./evidence-drawer";
import { PageHeading, Notice, result } from "./shared";
import { orderSources, verificationBadge } from "@/lib/genepath/evidence-rules";
export function SourceRegister() {
  return (
    <div className="source-list">
      {orderSources(result.sources).map((s) => (
        <article key={s.id} className="source-row" data-source-id={s.id}>
          <div>
            <h3>
              <FactButton text={s.verificationClaim} sourceIds={[s.id]} kind="source identity">
                {s.name}
              </FactButton>
            </h3>
            <p>
              {s.region} · Fetched / attempted {s.fetchedAt}
              <br />
              {s.version}
            </p>
          </div>
          <div>
            <a className="source-url" href={s.url} target="_blank" rel="noreferrer">
              {s.url}
              <ArrowUpRight className="inline size-3" />
            </a>
            <p>
              <strong>Licence:</strong>{" "}
              <FactButton text={s.license} sourceIds={[s.id]} kind="licence statement" />{" "}
              <a
                href={s.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline text-xs"
              >
                Terms ↗
              </a>
            </p>
            <p className="mt-2">{s.note}</p>
            <p className="data-note mt-2">
              {s.claimFound
                ? "Identity claim found in opened page · " + s.verifiedAt
                : "No exact claim found and dated."}
            </p>
          </div>
          <FactButton text={s.verificationClaim} sourceIds={[s.id]} kind="source identity">
            <span
              className={`verification-badge ${verificationBadge(s) === "Verified" ? "is-verified" : ""}`}
            >
              {verificationBadge(s)}
            </span>
          </FactButton>
        </article>
      ))}
    </div>
  );
}
export function SourcesPage() {
  return (
    <>
      <PageHeading
        eyebrow="Qatar first. Exact claims only."
        title="Sources, with their limits."
        description="Qatar institutions appear first in the requested order, followed by Qatar-affiliation paper searches and international public references. Opening a source is not the same as verifying every claim."
      />
      <div className="container page-content">
        <Notice>
          Verified means the exact institution identity claim was found in an opened source, with a
          date. Medicine, gene and event claims need their own evidence. Qatar Biobank could not be
          reached; Qatar author affiliations were found in ten opened PubMed records. This does not
          verify their medical conclusions.
        </Notice>
        <SourceRegister />
      </div>
    </>
  );
}
