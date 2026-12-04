import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ExternalLink, FileSearch, ShieldCheck } from "lucide-react";
import { useProfile } from "./profile-context";
import registry from "@/lib/genepath/verified-claims.json";
import { verificationBadge, orderSources } from "@/lib/genepath/evidence-rules";
type Fact = {
  text: string;
  sourceIds: string[];
  record: string | null;
  kind: string;
  reason: string;
};
const Context = createContext<(fact: Fact) => void>(() => {});
export function FactButton({
  text,
  sourceIds = [],
  record = null,
  kind = "claim",
  reason = "No exact claim-level verification has been recorded.",
  children,
}: {
  text: string;
  sourceIds?: string[];
  record?: string | null;
  kind?: string;
  reason?: string;
  children?: ReactNode;
}) {
  const open = useContext(Context);
  return (
    <Button
      variant="link"
      className="fact-button"
      onClick={() => open({ text, sourceIds, record, kind, reason })}
    >
      {children ?? text}
    </Button>
  );
}
export function EvidenceProvider({ children }: { children: ReactNode }) {
  const { profile } = useProfile();
  const claims = [...registry, ...(profile?.verifiedClaims ?? [])];
  const [fact, setFact] = useState<Fact | null>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const enhance = () => {
      node
        .querySelectorAll<HTMLElement>(
          "main p, main li, main td, main .data-note, main .medicine-fact, main .match-bar, main .insight > strong, main .pill, main .hero-assurance > span, main .hero-bottom > span, main .profile-stat > strong, footer p",
        )
        .forEach((el) => {
          if (
            el.closest('button,a,[role="dialog"],.console-replay') ||
            el.querySelector('button,a,[role="button"]') ||
            el.hasAttribute("data-evidence-fact")
          )
            return;
          const text = el.textContent?.trim();
          if (!text || text.length < 5) return;
          el.setAttribute("data-evidence-fact", "");
          el.setAttribute("tabindex", "0");
          el.setAttribute("role", "button");
          el.setAttribute("aria-label", "View evidence: " + text.slice(0, 110));
        });
    };
    enhance();
    const observer = new MutationObserver(enhance);
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [path, profile]);
  useEffect(() => setFact(null), [profile]);
  function inspect(target: EventTarget | null) {
    if (!(target instanceof Element) || target.closest('button,a,input,summary,[role="dialog"]'))
      return;
    const el = target.closest<HTMLElement>("[data-evidence-fact]");
    if (!el) return;
    const text = el.textContent?.trim() ?? "";
    const sourceId = el.closest<HTMLElement>("[data-source-id]")?.dataset["sourceId"];
    setFact({
      text,
      sourceIds: sourceId ? [sourceId] : [],
      record: null,
      kind: "public-record profile claim",
      reason:
        "This displayed claim has no exact verification record. Source access alone does not verify it.",
    });
  }
  const verified = fact ? claims.find((c) => c.text === fact.text) : undefined;
  const badge = verificationBadge(verified);
  const ids = verified?.sourceIds ?? fact?.sourceIds ?? [];
  const sources = orderSources((profile?.sources ?? []).filter((s) => ids.includes(s.id)));
  return (
    <Context.Provider value={setFact}>
      <div
        ref={root}
        onClick={(e) => inspect(e.target)}
        onKeyDown={(e) => {
          if (
            (e.key === "Enter" || e.key === " ") &&
            e.target instanceof Element &&
            e.target.hasAttribute("data-evidence-fact")
          ) {
            e.preventDefault();
            inspect(e.target);
          }
        }}
      >
        {children}
      </div>
      <Sheet
        open={fact !== null}
        onOpenChange={(open) => {
          if (!open) setFact(null);
        }}
      >
        <SheetContent className="evidence-drawer" side="right">
          <SheetHeader>
            <p className="eyebrow">Claim-level evidence</p>
            <SheetTitle>Behind this statement.</SheetTitle>
            <SheetDescription>
              Verification belongs to this exact claim, not merely to a fetched URL.
            </SheetDescription>
          </SheetHeader>
          <span className={`verification-badge ${badge === "Verified" ? "is-verified" : ""}`}>
            <ShieldCheck className="size-4" />
            {badge}
          </span>
          <blockquote className="drawer-claim">{fact?.text}</blockquote>
          <div className="drawer-section">
            <h3>What was checked</h3>
            <p>{verified?.reason ?? fact?.reason}</p>
            <p className="data-note mt-3">
              {badge === "Verified"
                ? "Claim found in opened source · " + verified?.verifiedAt
                : "No confirmed source match and date for this exact statement."}
            </p>
            <p className="data-note mt-2">Kind: {verified?.kind ?? fact?.kind}</p>
          </div>
          <div className="drawer-section">
            <h3>Evidence record</h3>
            <p className="font-mono text-xs break-all">
              {verified?.record ?? fact?.record ?? "No exact record linked to this statement."}
            </p>
          </div>
          <div className="drawer-section">
            <h3>Sources, Qatar first</h3>
            {sources.length ? (
              sources.map((s) => (
                <div className="drawer-source" key={s.id}>
                  <strong>{s.name}</strong>
                  <p>
                    {s.fetchedAt} · {s.version}
                  </p>
                  <p>{s.license}</p>
                  <Button
                    variant="link"
                    asChild
                    className="h-auto p-0 text-xs whitespace-normal text-left"
                  >
                    <a href={s.url} target="_blank" rel="noreferrer">
                      Open source <ExternalLink />
                    </a>
                  </Button>
                </div>
              ))
            ) : (
              <p>
                No exact external source attached. Unmatched statements are not verified public
                medical evidence.
              </p>
            )}
          </div>
          <div className="drawer-section">
            <FileSearch className="size-5 text-primary mb-3" />
            <p>
              Unknowns remain visible. An opened institution page does not verify a CFTR, medicine,
              event or outcome claim.
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </Context.Provider>
  );
}
