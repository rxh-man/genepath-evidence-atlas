import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Dna, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { Claim } from "./story-shared";
import { stationIds } from "@/lib/genepath/story-types";

export function AgentFlow() {
  const { profile: p, unlocked } = useProfile();
  const [step, setStep] = useState(0);
  const [previous, setPrevious] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => { setStep(0); setPrevious(0); setPlaying(false); }, [p?.runId]);
  useEffect(() => {
    const node = rail.current?.querySelector<HTMLElement>(`[data-station="${step}"]`);
    if (node && rail.current) rail.current.scrollTo({ left: Math.max(0, node.offsetLeft - rail.current.clientWidth / 2 + node.clientWidth / 2), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [step]);
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPlaying(false); return; }
    if (step === stationIds.length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => { setPrevious(step); setStep(step + 1); }, 1900);
    return () => window.clearTimeout(timer);
  }, [playing, step]);
  if (!p) return null;
  const agent = p.runLog.agents.find((item) => item.id === stationIds[step]);
  function change(next: number) { setPlaying(false); setPrevious(step); setStep(next); }
  return <section className="recorded-flow">
    <div className="flow-heading"><div><div className="eyebrow">Recorded execution · not live</div><h2>The agent handoffs</h2></div>
      <Button variant="outline" onClick={() => { if (step === 9) { setPrevious(step); setStep(0); } setPlaying(!playing); }} aria-label={playing ? "Pause station replay" : "Play station replay"}>{playing ? <Pause /> : <Play />}{playing ? "Pause" : "Replay"}</Button>
    </div>
    <div className="station-scroll" ref={rail}>
      <div className="station-rail">
        {stationIds.map((id, i) => {
          const logged = p.runLog.agents.find((item) => item.id === id);
          const skill = logged?.tools.find((item) => item.url?.includes("clawbio.ai"));
          return <Button variant="ghost" className={`station ${i === step ? "active-station" : ""}`} data-station={i} key={id} onClick={() => change(i)} aria-pressed={i === step} aria-label={`Station ${i + 1}: ${logged?.name ?? id}`}>
            <span className="station-number">{String(i + 1).padStart(2, "0")}</span>
            <strong>{logged?.name ?? id}</strong>
            <span className="skill-chip">{skill?.name ?? `GENEPATH ${id === "sign-off" ? "human review" : id}`}</span>
            <span className="skill-meta">{skill ? `${skill.version} · MIT${id === "classification" ? " · acmg" : ""}` : "No ClawBio skill"}</span>
            <span className="skill-status">{id === "annotation" ? "does not run on Windows yet" : id === "sign-off" && unlocked ? "Constructed review recorded" : logged?.status ?? "Not available"}</span>
          </Button>;
        })}
        <div key={`${p.runId}-${previous}-${step}`} className={`flow-traveller travel-from-${previous} travel-to-${step}`} aria-hidden="true"><Dna /><span className="agent-avatar">G</span></div>
      </div>
    </div>
    <div className="flow-scrubber"><ArrowLeft className="size-3" /><input type="range" min="0" max="9" value={step} onChange={(event) => change(Number(event.target.value))} aria-label="Scrub recorded agent stations" /><ArrowRight className="size-3" /></div>
    {agent && <div className="station-detail">
      <div className="station-detail-head"><h3>{agent.name}</h3><span className="pill">{agent.human && unlocked ? "Constructed review recorded" : agent.status}</span><span className="data-note">{agent.durationMs} ms · measured {agent.human ? "gate preparation" : "execution"}</span></div>
      <div className="station-skill-list">{agent.tools.map((tool) => tool.url ? <a key={tool.name} href={tool.url} target="_blank" rel="noreferrer"><strong>{tool.name}</strong><span>{tool.version} · MIT · Open ClawBio skill page</span></a> : <p key={tool.name}><strong>{tool.name}</strong><span>{tool.version} · No ClawBio skill</span></p>)}{agent.id === "annotation" && <p className="annotation-status">variant-annotation: does not run on Windows yet.</p>}</div>
      <div className="handoff-fields"><div><h4>Received</h4>{agent.received.map((file) => <span key={file}>{file}</span>)}</div><ArrowRight className="size-4" /><div><h4>Produced</h4>{agent.produced.map((file) => <span key={file}>{file}</span>)}</div></div>
      {agent.why.map((why, i) => <div key={i}><Claim text={why.decision} record={`data/runs/${p.accession}.json#runLog`} /><p className="station-reason">{why.reason}</p></div>)}
    </div>}
    <div className="flow-navigation"><Button variant="outline" onClick={() => change(step - 1)} disabled={step === 0}><ArrowLeft />Previous station</Button><span className="data-note">{step + 1} / {stationIds.length} · recorded log</span><Button variant="outline" onClick={() => change(step + 1)} disabled={step === 9}>Next station<ArrowRight /></Button></div>
  </section>;
}