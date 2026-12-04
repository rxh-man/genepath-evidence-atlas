import { describe, expect, it } from "vitest";
import { verificationBadge, orderSources } from "@/lib/genepath/evidence-rules";
import log from "@/lib/genepath/run-log.json";
import result from "@/lib/genepath/result.json";

describe("GENEPATH addendum rules", () => {
  it("never verifies a claim solely because a source opened", () => {
    expect(verificationBadge({ opened: true, claimFound: false, verifiedAt: "2026-12-04" })).toBe(
      "Not yet verified",
    );
  });
  it("requires an opened source and a matching claim", () => {
    expect(verificationBadge({ opened: false, claimFound: true, verifiedAt: "2026-12-04" })).toBe(
      "Not yet verified",
    );
  });
  it("requires a verification date", () => {
    expect(verificationBadge({ opened: true, claimFound: true, verifiedAt: null })).toBe(
      "Not yet verified",
    );
  });
  it("verifies only an opened, matched, dated claim", () => {
    expect(verificationBadge({ opened: true, claimFound: true, verifiedAt: "2026-12-04" })).toBe(
      "Verified",
    );
  });
  it("keeps unmatched claims unverified", () => {
    expect(verificationBadge(undefined)).toBe("Not yet verified");
  });
  it("puts Qatar institutions first in the requested order, then Qatar papers", () => {
    const ids = ["clinvar", "qatar-papers", "qf", "biobank", "qna", "moph", "hamad", "sidra"];
    expect(orderSources(ids.map((id) => ({ id }))).map((s) => s.id)).toEqual([
      "sidra",
      "hamad",
      "moph",
      "qna",
      "biobank",
      "qf",
      "qatar-papers",
      "clinvar",
    ]);
    expect(result.sources.slice(0, 7).map((s) => s.id)).toEqual([
      "sidra",
      "hamad",
      "moph",
      "qna",
      "biobank",
      "qf",
      "qatar-papers",
    ]);
  });
  it("records all ten requested roles with human-only sign-off", () => {
    expect(log.agents.map((a) => a.name)).toEqual([
      "Orchestrator",
      "Input",
      "Annotation",
      "Classification",
      "Medicine",
      "Case",
      "Ranking",
      "Checker",
      "Writer",
      "Sign-off",
    ]);
    expect(log.agents.filter((a) => a.human).map((a) => a.name)).toEqual(["Sign-off"]);
  });
  it("uses no language model for any decision", () => {
    expect(log.usesLanguageModel).toBe(false);
    for (const a of log.agents) expect(a.usesLanguageModel).toBe(false);
  });
  it("links every handoff to a named recorded file and receiving role", () => {
    expect(log.handoffs).toHaveLength(12);
    for (const h of log.handoffs) {
      const sender = log.agents.find((a) => a.id === h.from);
      const recipient = log.agents.find((a) => a.id === h.to);
      expect(sender?.produced).toContain(h.file);
      expect(recipient?.received).toContain(h.file);
      expect(h.sha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });
});
