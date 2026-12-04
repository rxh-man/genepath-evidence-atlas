import type { ReactNode } from "react";
import { Info } from "lucide-react";
import result from "@/lib/genepath/result.json";
import { FactButton } from "./evidence-drawer";
export { result };
export type Variant = (typeof result.variants)[number];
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
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-line" />
      {children}
    </div>
  );
}
export function Pill({
  children,
  tone = "teal",
}: {
  children: ReactNode;
  tone?: "teal" | "warning" | "neutral";
}) {
  return <span className={`pill ${tone === "teal" ? "" : tone}`}>{children}</span>;
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div className="container">
        <Eyebrow>{eyebrow} · DEMO</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="page-heading-bottom">
          <span className="data-note">
            {result.runId} · Fictional sample · {result.createdAt}
          </span>
          {children ?? <Pill>Synthetic data only</Pill>}
        </div>
      </div>
    </div>
  );
}
export function Notice({ children, warning = false }: { children: ReactNode; warning?: boolean }) {
  return (
    <div className={`notice ${warning ? "warning" : ""}`}>
      <Info />
      <div>{children}</div>
    </div>
  );
}
export function MatchBar({ count }: { count: number }) {
  return (
    <div className="match-bar" aria-label={`${count} of 4 fictional symptom terms matched`}>
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className={`match-segment ${i < count ? "filled" : ""}`} />
      ))}
      <span>{count}/4 fictional matches</span>
    </div>
  );
}
export function SourceLink({ id }: { id: string }) {
  const s = result.sources.find((s) => s.id === id);
  if (!s) return <span>Source not verified.</span>;
  return (
    <span>
      <FactButton text={s.verificationClaim} sourceIds={[s.id]} kind="source identity">
        {s.name}
      </FactButton>{" "}
      · {s.fetchedAt} · {s.license}
    </span>
  );
}
