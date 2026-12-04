import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type profileShape from "@/lib/genepath/profiles/result_A.json";
import { familyReleased, type ReviewApproval } from "@/lib/genepath/profile-rules";
type BaseVariant = (typeof profileShape.variants)[number];
export type Profile = Omit<typeof profileShape, "variants" | "selection"> & {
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
const loaders = {
  A: () => import("@/lib/genepath/profiles/result_A.json"),
  B: () => import("@/lib/genepath/profiles/result_B.json"),
  C: () => import("@/lib/genepath/profiles/result_C.json"),
  D: () => import("@/lib/genepath/profiles/result_D.json"),
};
const Context = createContext<{
  caseId: CaseId;
  profile: Profile | null;
  select: (id: CaseId) => void;
  approval: ReviewApproval | null;
  approve: () => void;
  revoke: () => void;
}>({
  caseId: "A",
  profile: null,
  select: () => {},
  approval: null,
  approve: () => {},
  revoke: () => {},
});
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [caseId, setCaseId] = useState<CaseId>("A");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [approval, setApproval] = useState<ReviewApproval | null>(null);
  useEffect(() => {
    let current = true;
    loaders[caseId]().then((mod) => {
      if (current) setProfile(mod.default);
    });
    return () => {
      current = false;
    };
  }, [caseId]);
  return (
    <Context.Provider
      value={{
        caseId,
        profile,
        approval,
        select: (id) => {
          if (id !== caseId) {
            setProfile(null);
            setApproval(null);
            setCaseId(id);
          }
        },
        approve: () => {
          if (profile)
            setApproval({ runId: profile.runId, reviewer: "Constructed clinician review" });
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
