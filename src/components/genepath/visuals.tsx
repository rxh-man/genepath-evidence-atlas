import { useState, type PointerEvent } from "react";

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 36 44" fill="none" aria-hidden="true">
      <path
        d="M8 3c0 13 20 14 20 26M28 3c0 13-20 14-20 26M8 29c0 5 5 8 10 12M28 29c0 5-5 8-10 12"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path d="m11 9 14 0M12 16h12M11 24h14M11 32h14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
export function Owl() {
  return (
    <svg
      className="owl"
      viewBox="0 0 50 56"
      role="img"
      aria-label="Ollie the Owl, illustrative drawing"
    >
      <path
        className="owl-body"
        d="M8 19 8 6l12 8a24 24 0 0 1 10 0l12-8v13c4 5 5 10 3 18-2 11-12 15-20 15S7 48 5 37c-2-8-1-13 3-18Z"
      />
      <path d="m10 32 6 12m24-12-6 12M16 51v3m18-3v3" stroke="currentColor" strokeWidth="1.5" />
      <circle className="owl-eye" cx="17" cy="26" r="9" />
      <circle className="owl-eye" cx="33" cy="26" r="9" />
      <circle fill="currentColor" cx="18" cy="26" r="3" />
      <circle fill="currentColor" cx="32" cy="26" r="3" />
      <path d="m22 35 3 5 3-5" fill="currentColor" />
    </svg>
  );
}
export function Helix() {
  const rungs = Array.from({ length: 39 }, (_, i) => {
    const y = 90 + i * 11;
    const phase = (y - 90) / 66;
    const a = 270 + 92 * Math.sin(phase);
    const b = 270 - 92 * Math.sin(phase);
    return { y, a, b };
  });
  const strand = (sign: number) =>
    Array.from({ length: 240 }, (_, i) => {
      const y = 80 + i * 1.85;
      return `${i === 0 ? "M" : "L"}${270 + sign * 92 * Math.sin((y - 90) / 66)},${y}`;
    }).join(" ");
  return (
    <svg
      className="helix-scene"
      viewBox="0 0 600 630"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustrative animated DNA double helix"
    >
      <defs>
        <pattern id="gene-grid" width="35" height="35" patternUnits="userSpaceOnUse">
          <path className="scene-grid" d="M35 0H0V35" fill="none" />
        </pattern>
      </defs>
      <rect width="600" height="630" fill="url(#gene-grid)" />
      <g className="helix-float">
        <path className="helix-strand helix-back" d={strand(-1)} />
        <g>
          {rungs.map(({ y, a, b }, i) => (
            <g key={i}>
              <line className="helix-rung" x1={a} x2={b} y1={y} y2={y} />
              <circle className="helix-node" cx={a} cy={y} r="2.5" />
              <circle className="helix-node" cx={b} cy={y} r="2.5" />
            </g>
          ))}
        </g>
        <path className="helix-strand" d={strand(1)} />
      </g>
      <path className="scene-tick" d="M401 193h70v-25M352 404h94v30M150 441h-39v25" fill="none" />
      <text className="scene-label" x="456" y="155">
        CFTR
      </text>
      <text className="scene-label" x="401" y="450">
        EVIDENCE FIRST
      </text>
      <text className="scene-label" x="55" y="481">
        ILLUSTRATIVE
      </text>
      <text className="scene-label" x="426" y="568">
        CHR 07 · SCHEMATIC
      </text>
      <g className="scene-tick">
        <path d="M510 96v420" />
        {Array.from({ length: 29 }, (_, i) => (
          <line key={i} x1="510" x2={i % 4 === 0 ? 521 : 516} y1={96 + i * 15} y2={96 + i * 15} />
        ))}
      </g>
    </svg>
  );
}
export function GeneMap() {
  return (
    <svg
      className="gene-map"
      viewBox="0 0 1000 118"
      role="img"
      aria-label="Six fictional CFTR gene positions. Schematic, not to scale."
    >
      <text x="0" y="17">
        CFTR · FICTIONAL POSITIONS
      </text>
      <text x="750" y="17">
        Schematic, not to scale.
      </text>
      <line x1="20" x2="980" y1="57" y2="57" />
      {Array.from({ length: 18 }, (_, i) => (
        <rect
          className="gene-block"
          key={i}
          x={35 + i * 53}
          y="47"
          width={i % 3 === 0 ? 22 : 12}
          height="20"
          rx="1"
        />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <circle className="gene-position" cx={95 + i * 160} cy="57" r="5" />
          <line x1={95 + i * 160} x2={95 + i * 160} y1="68" y2="83" />
          <text x={95 + i * 160} y="101" textAnchor="middle">
            DEMO 0{i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
type Case = { id: string; name: string; variantIds: string[]; termIds: string[] };
export function CaseNetwork({
  cases,
  selected,
  onSelect,
}: {
  cases: Case[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const [positions, setPositions] = useState([
    { x: 460, y: 225 },
    { x: 215, y: 130 },
    { x: 685, y: 100 },
    { x: 745, y: 285 },
    { x: 275, y: 340 },
    { x: 505, y: 365 },
  ]);
  const [drag, setDrag] = useState<number | null>(null);
  function move(event: PointerEvent<SVGSVGElement>) {
    if (drag === null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const point = {
      x: Math.max(80, Math.min(840, ((event.clientX - rect.left) * 920) / rect.width)),
      y: Math.max(60, Math.min(400, ((event.clientY - rect.top) * 450) / rect.height)),
    };
    setPositions((old) => old.map((p, i) => (i === drag ? point : p)));
  }
  const edges = cases.flatMap((a, i) =>
    cases.slice(i + 1).flatMap((b, j) => {
      const variant = a.variantIds.some((v) => b.variantIds.includes(v));
      const symptom = a.termIds.some((v) => b.termIds.includes(v));
      return variant || symptom ? [{ a: i + 1, b: i + j + 2, variant }] : [];
    }),
  );
  return (
    <svg
      className="network"
      viewBox="0 0 920 450"
      role="img"
      aria-label="Fictional case network with draggable nodes"
      onPointerMove={move}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
    >
      <defs>
        <pattern id="case-grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".65" className="gene-position" opacity=".15" />
        </pattern>
      </defs>
      <rect width="920" height="450" fill="url(#case-grid)" />
      {cases.map((_, i) => {
        const a = positions[0],
          b = positions[i + 1];
        return a && b ? (
          <line className="network-link" key={`main-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ) : null;
      })}
      {edges.map((e, i) => {
        const a = positions[e.a],
          b = positions[e.b];
        return a && b ? (
          <line
            key={i}
            className={`network-link ${e.variant ? "shared-variant" : ""}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
          />
        ) : null;
      })}
      {positions.map((p, i) => (
        <g
          key={i}
          onPointerDown={(e) => {
            setDrag(i);
            e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
            if (i > 0) {
              const c = cases[i - 1];
              if (c) onSelect(c.id);
            }
          }}
        >
          <circle
            className={`network-node ${i === 0 ? "main" : ""}`}
            cx={p.x}
            cy={p.y}
            r={i === 0 ? 47 : selected === cases[i - 1]?.id ? 34 : 29}
          />
          <text
            className={i === 0 ? "network-main-label" : "network-label"}
            x={p.x}
            y={p.y + 4}
            textAnchor="middle"
          >
            {i === 0 ? "Demo file" : cases[i - 1]?.name}
          </text>
          <text
            className="network-sublabel"
            x={p.x}
            y={p.y + (i === 0 ? 68 : 50)}
            textAnchor="middle"
          >
            {i === 0 ? "FICTIONAL INPUT" : "FICTIONAL CASE"}
          </text>
        </g>
      ))}
    </svg>
  );
}
