import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Play,
  Pause,
  RotateCcw,
  FileJson2,
  Terminal,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import log from "@/lib/genepath/run-log.json";
import { PageHeading, Pill, Notice, Eyebrow } from "./shared";
import { FactButton } from "./evidence-drawer";
export function AgentGraph() {
  return (
    <div className="handoff-wrap">
      <svg
        className="handoff-graph"
        viewBox="0 0 1080 900"
        role="img"
        aria-label="Recorded file handoffs between ten deterministic roles"
      >
        <defs>
          <marker
            id="handoff-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0 10 5 0 10" fill="var(--primary)" />
          </marker>
        </defs>
        {log.handoffs.map((h, i) => {
          const a = log.agents.findIndex((a) => a.id === h.from),
            b = log.agents.findIndex((a) => a.id === h.to);
          const x1 = a % 2 === 0 ? 315 : 770,
            y1 = 58 + Math.floor(a / 2) * 174,
            x2 = b % 2 === 0 ? 315 : 770,
            y2 = 58 + Math.floor(b / 2) * 174;
          const path = `M${x1},${y1 + 24} C${x1},${y1 + 94} ${x2},${y2 - 60} ${x2},${y2 - 26}`;
          return (
            <g key={i}>
              <path
                id={`handoff-${i}`}
                className="handoff-line"
                d={path}
                markerEnd="url(#handoff-arrow)"
              />
              <text
                className="handoff-label"
                x={(x1 + x2) / 2 + (i % 2 ? 35 : -15)}
                y={(y1 + y2) / 2 + 13}
              >
                {h.file}
              </text>
              <circle className="handoff-dot" r="4">
                <animateMotion
                  dur={`${Math.max(2, log.durationMs / 1000)}s`}
                  begin={`${i * 0.3}s`}
                  repeatCount="indefinite"
                >
                  <mpath href={`#handoff-${i}`} />
                </animateMotion>
              </circle>
            </g>
          );
        })}
        {log.agents.map((a, i) => (
          <g key={a.id}>
            <rect
              className={`handoff-node ${a.human ? "human-node" : ""}`}
              x={i % 2 === 0 ? 230 : 685}
              y={32 + Math.floor(i / 2) * 174}
              width="170"
              height="53"
              rx="4"
            />
            <text
              className="handoff-node-label"
              textAnchor="middle"
              x={i % 2 === 0 ? 315 : 770}
              y={62 + Math.floor(i / 2) * 174}
            >
              {a.name}
              {a.human ? " · HUMAN" : ""}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
export function AgentsPage() {
  const [open, setOpen] = useState<string | null>("classification");
  return (
    <>
      <PageHeading
        eyebrow="Fixed rules. Shared evidence."
        title="Meet the evidence team."
        description="Each role receives files, applies a fixed tool or rule, and passes a recorded result onward. Sign-off belongs to a human clinician, not an agent."
      >
        <Button asChild variant="outline" size="sm">
          <Link to="/run">
            <Terminal />
            Replay the run
          </Link>
        </Button>
      </PageHeading>
      <div className="container page-content">
        <Notice>
          These agents follow fixed rules and tools. No language model decides anything in this
          build.
        </Notice>
        <div className="agents-intro">
          <div>
            <Eyebrow>Recorded execution, not an imagined conversation</Eyebrow>
            <h2>Files move. Evidence stays attached.</h2>
            <p>
              Agents do not chat. They pass results through a shared file. Cards, Why panels,
              timings and handoffs below come directly from the recorded run log.
            </p>
          </div>
          <div className="agent-run-meta">
            <FactButton
              text={`${log.agents.length} recorded roles and ${log.handoffs.length} handoffs.`}
              record="run-log.json"
              kind="computed from recorded run"
            >
              <FileJson2 className="size-5" />
              {log.agents.length} roles · {log.handoffs.length} handoffs
            </FactButton>
            <p className="data-note">
              Recorded {log.recordedAt}
              <br />
              Computed from run-log.json · {log.durationMs} ms
            </p>
          </div>
        </div>
        <details className="handoff-details">
          <summary>
            Recorded handoff graph <ArrowUpRight className="inline size-3" />
          </summary>
          <AgentGraph />
          <p className="data-note">
            Replay animation of recorded file handoffs. It does not indicate current execution.
          </p>
        </details>
        <div className="agent-grid">
          {log.agents.map((a, i) => (
            <article className={`agent-card ${a.human ? "human-agent" : ""}`} key={a.id}>
              <div className="agent-card-top">
                <span className="rank-number">{String(i + 1).padStart(2, "0")}</span>
                <Pill tone={a.status === "Not run" ? "warning" : a.human ? "neutral" : "teal"}>
                  {a.status}
                </Pill>
              </div>
              <h2>
                {a.human && <UserRound className="inline size-5 mr-2" />}
                {a.name}
                {a.human && <span className="human-label">Human, not an agent</span>}
              </h2>
              <FactButton
                text={a.role}
                record={`run-log.json#agents/${a.id}`}
                kind="recorded role"
              />
              <div className="agent-tools">
                {a.tools.map((t) =>
                  t.url ? (
                    <a key={t.name} href={t.url} target="_blank" rel="noreferrer">
                      {t.name}
                      <ArrowUpRight className="size-3" />
                      <span>{t.version}</span>
                    </a>
                  ) : (
                    <p key={t.name}>
                      {t.name}
                      <span>{t.version}</span>
                    </p>
                  ),
                )}
              </div>
              <div className="agent-file-grid">
                <div>
                  <h3>Received</h3>
                  {a.received.map((f) => (
                    <FactButton
                      key={f}
                      text={`${a.name} received ${f}.`}
                      record="run-log.json"
                      kind="recorded file"
                    >
                      {f}
                    </FactButton>
                  ))}
                </div>
                <div>
                  <h3>Produced</h3>
                  {a.produced.map((f) => (
                    <FactButton
                      key={f}
                      text={`${a.name} produced ${f}.`}
                      record="run-log.json"
                      kind="recorded file"
                    >
                      {f}
                    </FactButton>
                  ))}
                </div>
              </div>
              <div className="agent-decisions">
                <h3>Decided</h3>
                {a.decisions.map((d, i) => (
                  <FactButton key={i} text={d} record="run-log.json" kind="recorded decision" />
                ))}
                <h3>Declined to decide</h3>
                {a.declined.map((d, i) => (
                  <FactButton key={i} text={d} record="run-log.json" kind="recorded refusal" />
                ))}
              </div>
              <div className="agent-card-bottom">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen((v) => (v === a.id ? null : a.id))}
                  aria-expanded={open === a.id}
                  className="text-primary -ml-2"
                >
                  Why <ChevronDown className={open === a.id ? "rotate-180" : ""} />
                </Button>
                <FactButton
                  text={`${a.name} measured duration: ${a.durationMs} ms.`}
                  record="run-log.json"
                  kind="measured run duration"
                >
                  {a.durationMs} ms
                </FactButton>
              </div>
              {open === a.id && (
                <div className="why-panel">
                  {a.why.map((w, i) => (
                    <div key={i}>
                      <h4>{w.rule}</h4>
                      <FactButton
                        text={w.decision}
                        record="run-log.json"
                        kind="recorded decision"
                      />
                      <FactButton text={w.reason} record="run-log.json" kind="recorded reason" />
                    </div>
                  ))}
                </div>
              )}
              <p className="data-note mt-4">
                {a.usesLanguageModel
                  ? "Language model used at this step."
                  : "No language model used."}
              </p>
            </article>
          ))}
        </div>
        <section className="mt-9">
          <h2 className="text-xl font-medium mb-4">Every handoff, on record</h2>
          <div className="table-wrap">
            <table className="skills-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>To</th>
                  <th>Shared result file</th>
                </tr>
              </thead>
              <tbody>
                {log.handoffs.map((h, i) => (
                  <tr key={i}>
                    <td>{log.agents.find((a) => a.id === h.from)?.name}</td>
                    <td>{log.agents.find((a) => a.id === h.to)?.name}</td>
                    <td>
                      <FactButton
                        text={`${h.from} passed ${h.file} to ${h.to}.`}
                        record="run-log.json"
                        kind="recorded handoff"
                      >
                        {h.file}
                      </FactButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="data-note mt-4">{log.timingNote}</p>
        </section>
      </div>
    </>
  );
}
export function ConsoleReplay() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (position >= log.events.length) {
      setPlaying(false);
      return;
    }
    if (reduced) {
      setPosition(log.events.length);
      setPlaying(false);
      return;
    }
    const current = log.events[position],
      previous = log.events[position - 1];
    const wait = Math.max(
      100,
      Math.min(1500, (current?.offsetMs ?? 0) - (previous?.offsetMs ?? 0)),
    );
    const timer = setTimeout(() => setPosition((i) => i + 1), wait);
    return () => clearTimeout(timer);
  }, [playing, position, reduced]);
  return (
    <section className="console-replay">
      <div className="console-header">
        <div>
          <Terminal className="size-4" />
          <h2>Recorded skill console</h2>
        </div>
        <div>
          <Button
            variant="ghost"
            size="icon"
            title={playing ? "Pause replay" : "Play recorded replay"}
            aria-label={playing ? "Pause replay" : "Play recorded replay"}
            onClick={() => {
              if (position === log.events.length) setPosition(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Reset replay"
            aria-label="Reset replay"
            onClick={() => {
              setPlaying(false);
              setPosition(0);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
      <p className="console-label">Replay of run {log.recordedAt}, from the recorded log.</p>
      <div className="console-lines" role="log" aria-live="off">
        {position === 0 ? (
          <p>Recorded log ready. No live execution.</p>
        ) : (
          log.events.slice(0, position).map((e, i) => (
            <p key={i} className={`console-event-${e.event}`}>
              <span>+{e.offsetMs.toFixed(3)} ms</span>
              <span>
                {e.message}
                {e.durationMs !== null ? ` · measured ${e.durationMs} ms` : ""}
              </span>
            </p>
          ))
        )}
      </div>
      <div className="console-footer">
        <span>
          {position}/{log.events.length} recorded events
        </span>
        <span>Recorded durations are real. Replay pacing is illustrative.</span>
      </div>
    </section>
  );
}
