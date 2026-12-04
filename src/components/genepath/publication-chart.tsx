import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import trends from "@/lib/genepath/trends.json";
import { SourceLink } from "./shared";
import { FactButton } from "./evidence-drawer";
export function PublicationChart() {
  const [allele, setAllele] = useState("F508del");
  const trend = trends.find((t) => t.allele === allele);
  if (!trend) return null;
  return (
    <section className="mt-10">
      <div className="toolbar">
        <div>
          <h2 className="text-2xl font-medium">Publication query trend</h2>
          <p className="data-note mt-2">Counts of matching papers, not medical conclusions.</p>
        </div>
        <div className="filter-tabs">
          {trends.map((t) => (
            <Button
              key={t.allele}
              variant="ghost"
              size="sm"
              className={allele === t.allele ? "selected" : ""}
              onClick={() => setAllele(t.allele)}
              aria-pressed={allele === t.allele}
            >
              {t.allele}
            </Button>
          ))}
        </div>
      </div>
      <div className="publication-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={trend.series} margin={{ top: 15, right: 15, bottom: 10, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="year"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CountTooltip />} cursor={{ fill: "var(--teal-soft)" }} />
            <Bar dataKey="count" fill="var(--primary)" maxBarSize={45} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="data-note mt-3">
        Computed from PubMed E-utilities, {trend.fetchedAt}. NCBI public metadata policy.
        Current-year count is partial.
      </p>
      <p className="data-note mt-2">
        Query for each year: CFTR AND {allele} AND YYYY[Date - Publication]
      </p>
      <p className="data-note mt-2">
        <SourceLink id="pubmed" />
      </p>
      <details className="mt-4">
        <summary className="text-link cursor-pointer">Annual counts and exact queries</summary>
        <div className="table-wrap mt-3">
          <table className="skills-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Count</th>
                <th>Exact query</th>
              </tr>
            </thead>
            <tbody>
              {trend.series.map((s) => (
                <tr key={s.year}>
                  <td>{s.year}</td>
                  <td>
                    <FactButton
                      text={`${s.count} PubMed query matches for ${trend.allele} in ${s.year}.`}
                      sourceIds={["pubmed"]}
                    >
                      {s.count ?? "Not yet verified"}
                    </FactButton>
                  </td>
                  <td>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.query}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
function CountTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: number | string;
}) {
  if (!active) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      <p>{payload?.[0]?.value ?? "Not verified"} query matches</p>
      <small>PubMed E-utilities, 2026</small>
    </div>
  );
}
