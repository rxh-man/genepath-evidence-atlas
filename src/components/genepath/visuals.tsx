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
        PUBLIC GENES
      </text>
      <text className="scene-label" x="401" y="450">
        EVIDENCE FIRST
      </text>
      <text className="scene-label" x="55" y="481">
        ILLUSTRATIVE
      </text>
      <text className="scene-label" x="426" y="568">
        DNA · SCHEMATIC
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
