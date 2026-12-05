import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type profileShape from "@/lib/genepath/profiles/result_A.json";
import { familyReleased, type ReviewApproval } from "@/lib/genepath/profile-rules";
import library from "@/lib/genepath/samples.json";
import type { GeneStory } from "@/lib/genepath/story-types";
import { reviewComplete } from "@/lib/genepath/cf-rules";
import fixedCases from "@/lib/genepath/profiles/index.json";
type BaseVariant = (typeof profileShape.variants)[number];
export type Profile = Omit<typeof profileShape, "variants" | "selection" | "story"> & {
  story?: GeneStory;
  selection: Omit<typeof profileShape.selection, "missing" | "accession"> & {
    missing: string | null;
    accession: string | null;
  };
  variants: Array<
    Omit<BaseVariant, "reference" | "alternate" | "engineOutcome" | "agentReason" | "spdi"> & {
      spdi: string | null;
      reference: string | null;
      alternate: string | null;
      engineOutcome?: string;
      agentReason?: string;
    }
  >;
};
export type CaseId = "A" | "B" | "C" | "D";
const Context = createContext<{
  caseId: CaseId;
  profile: Profile | null;
  select: (id: CaseId) => void;
  selectSample: (accession: string) => void;
  error: string | null;
  approval: ReviewApproval | null;
  approve: (checks: readonly boolean[]) => void;
  revoke: () => void;
}>({
  caseId: "A",
  profile: null,
  select: () => {},
  selectSample: () => {},
  error: null,
  approval: null,
  approve: () => {},
  revoke: () => {},
});
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [caseId, setCaseId] = useState<CaseId>("A");
  const [accession, setAccession] = useState(library.samples[0]?.accession ?? "");
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [approval, setApproval] = useState<ReviewApproval | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setProfile(null);
    setApproval(null);
    setError(null);
    fetch(`/data/runs/${encodeURIComponent(accession)}.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("The selected sample run is not available.");
        const result: Profile = await response.json();
        if (result.accession !== accession) throw new Error("The sample run does not match this accession.");
        if (!controller.signal.aborted) setProfile(result);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : "Sample run not available.");
      });
    return () => {
      controller.abort();
    };
  }, [accession]);
  function selectSample(next: string) {
    const sample = library.samples.find((item) => item.accession === next);
    if (!sample || next === accession) return;
    setProfile(null);
    setApproval(null);
    setError(null);
    setCaseId(sample.caseId as CaseId);
    setAccession(next);
  }
  return (
    <Context.Provider
      value={{
        caseId,
        profile,
        error,
        selectSample,
        approval,
        select: (id) => {
          const sample = fixedCases.find((item) => item.caseId === id);
          if (sample) selectSample(sample.accession);
        },
        approve: (checks) => {
          if (profile && reviewComplete(checks))
            setApproval({ runId: profile.runId, reviewer: "Constructed clinician review", reviewedAt: new Date().toISOString() });
        },
        revoke: () => setApproval(null),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useProfile() {
  const context = useContext(Context);
  return {
    ...context,
    unlocked: context.profile ? familyReleased(context.approval, context.profile.runId) : false,
  };
}
