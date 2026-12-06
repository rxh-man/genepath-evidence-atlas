export type ClassificationRuleRow = {
  rule: string;
  status: "met" | "not met" | "withheld";
  reason: string;
};

type ClassificationRecord = {
  sourceClassification: string;
  reviewStatus: string;
  reviewStars: number;
  variants: Array<{
    criteria?: unknown;
    sourceAuditFlags?: unknown;
    frequencyNote?: string;
  }>;
  story?: { evidence?: { reason?: string } };
};

function recordedList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value.replace(/'/g, '"'));
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function classificationRuleRows(profile: ClassificationRecord): ClassificationRuleRow[] {
  const variant = profile.variants[0];
  const criteria = recordedList(variant?.criteria);
  const flags = recordedList(variant?.sourceAuditFlags);
  const rows: ClassificationRuleRow[] = [
    {
      rule: "ClinVar classification is supplied",
      status: profile.sourceClassification ? "met" : "not met",
      reason: profile.sourceClassification ? `The saved record states ${profile.sourceClassification}.` : "The saved record has no classification.",
    },
    {
      rule: "ClinVar review status is supplied",
      status: profile.reviewStatus ? "met" : "not met",
      reason: profile.reviewStatus ? `${profile.reviewStatus}; ${profile.reviewStars} review stars.` : "The saved record has no review status.",
    },
  ];
  for (const criterion of criteria) {
    const unsupported = flags.length > 0;
    rows.push({
      rule: `Engine criterion ${criterion}`,
      status: unsupported ? "withheld" : "met",
      reason: unsupported
        ? `The engine recorded ${criterion}, but its required independent evidence was not loaded; audit flags: ${flags.join(", ")}.`
        : `The recorded engine output lists ${criterion}.`,
    });
  }
  for (const flag of flags) {
    if (!criteria.length) rows.push({ rule: `Evidence audit ${flag}`, status: "withheld", reason: "The recorded audit could not support an independent evidence rule." });
  }
  rows.push(
    {
      rule: "Independent population-frequency evidence",
      status: "withheld",
      reason: variant?.frequencyNote ?? "No independently verified population-frequency evidence is loaded.",
    },
    {
      rule: "Variant-matched research evidence",
      status: "withheld",
      reason: profile.story?.evidence?.reason ?? "No independently verified variant-matched research evidence is loaded.",
    },
    {
      rule: "Personal and family clinical context",
      status: "withheld",
      reason: "No personal test, symptoms or family history is collected or loaded in this public-record prototype.",
    },
  );
  return rows;
}
