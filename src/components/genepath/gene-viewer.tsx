import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { CatmullRomCurve3, Color, Group, InstancedMesh, Object3D, TubeGeometry, Vector3 } from "three";
import { useProfile } from "./profile-context";
import { Claim } from "./story-shared";

type Palette = { primary: string; secondary: string; highlight: string; light: string };
function tokenColor(token: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  context.fillRect(0, 0, 1, 1);
  const values = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${values[0]},${values[1]},${values[2]})`;
}
function point(t: number, side = 1) {
  return new Vector3((t - 0.5) * 10, Math.sin(t * Math.PI * 5) * side * 0.8, Math.cos(t * Math.PI * 5) * side * 0.8);
}
function HelixModel({ palette, onReady }: { palette: Palette; onReady: () => void }) {
  const group = useRef<Group>(null);
  const rods = useRef<InstancedMesh>(null);
  const nodes = useRef<InstancedMesh>(null);
  const ready = useRef(false);
  const geometry = useMemo(() => [1, -1].map((side) => new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => point(i / 120, side))), 160, 0.065, 8, false)), []);
  useEffect(() => () => geometry.forEach((item) => item.dispose()), [geometry]);
  useEffect(() => {
    const rod = rods.current, node = nodes.current;
    if (!rod || !node) return;
    const dummy = new Object3D();
    for (let i = 0; i < 40; i++) {
      const a = point(i / 39), b = point(i / 39, -1);
      dummy.position.copy(a).add(b).multiplyScalar(0.5);
      dummy.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
      dummy.scale.set(1, a.distanceTo(b), 1); dummy.updateMatrix(); rod.setMatrixAt(i, dummy.matrix);
      for (let j = 0; j < 2; j++) {
        dummy.position.copy(j === 0 ? a : b); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); node.setMatrixAt(i * 2 + j, dummy.matrix);
      }
    }
    rod.instanceMatrix.needsUpdate = true; node.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.x += Math.min(delta, 0.05) * 0.1;
    if (!ready.current) { ready.current = true; onReady(); }
  });
  return <group ref={group} rotation={[0.2, -0.1, -0.08]}>
    {geometry.map((item, i) => <mesh geometry={item} key={i}><meshStandardMaterial color={i === 0 ? palette.primary : palette.secondary} roughness={0.4} metalness={0.2} /></mesh>)}
    <instancedMesh ref={rods} args={[undefined, undefined, 40]}><cylinderGeometry args={[0.035, 0.035, 1, 8]} /><meshStandardMaterial color={palette.secondary} roughness={0.55} /></instancedMesh>
    <instancedMesh ref={nodes} args={[undefined, undefined, 80]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color={palette.primary} roughness={0.35} /></instancedMesh>
    <mesh position={point(0.5)}><sphereGeometry args={[0.2, 20, 16]} /><meshStandardMaterial color={palette.highlight} emissive={new Color(palette.highlight)} emissiveIntensity={0.45} /></mesh>
    <mesh position={point(0.5)}><sphereGeometry args={[0.32, 16, 12]} /><meshBasicMaterial color={palette.highlight} transparent opacity={0.15} depthWrite={false} /></mesh>
  </group>;
}
function StillHelix() {
  const left = Array.from({ length: 81 }, (_, i) => `${30 + i * 8},${140 + Math.sin(i / 80 * Math.PI * 5) * 48}`).join(" ");
  const right = Array.from({ length: 81 }, (_, i) => `${30 + i * 8},${140 - Math.sin(i / 80 * Math.PI * 5) * 48}`).join(" ");
  return <svg className="gene-still" viewBox="0 0 700 280" role="img" aria-label="Still schematic of the gene strand with the changed position highlighted">
    {Array.from({ length: 40 }, (_, i) => <line key={i} x1={30 + i * 640 / 39} x2={30 + i * 640 / 39} y1={140 + Math.sin(i / 39 * Math.PI * 5) * 48} y2={140 - Math.sin(i / 39 * Math.PI * 5) * 48} className="still-rung" />)}
    <polyline points={left} className="still-strand" /><polyline points={right} className="still-strand still-back" /><circle cx="350" cy="188" r="9" className="still-highlight" />
  </svg>;
}
export default function GeneViewer() {
  const { profile: p } = useProfile();
  const [palette, setPalette] = useState<Palette | null>(null);
  const [still, setStill] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lens, setLens] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(media.matches);
    sync(); media.addEventListener("change", sync);
    setPalette({ primary: tokenColor("--primary"), secondary: tokenColor("--helix-faint"), highlight: tokenColor("--warning"), light: tokenColor("--card") });
    return () => media.removeEventListener("change", sync);
  }, []);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (still || !surface.current) return;
    const rect = surface.current.getBoundingClientRect();
    const x = Math.max(82, Math.min(rect.width - 82, event.clientX - rect.left));
    const y = Math.max(65, Math.min(rect.height - 65, event.clientY - rect.top));
    surface.current.style.setProperty("--lens-x", `${x}px`);
    surface.current.style.setProperty("--lens-y", `${y}px`);
    setLens(true);
  }
  if (!p) return null;
  const variant = p.variants[0];
  return <section className="gene-viewer" data-scene-ready={still || failed || ready ? "true" : undefined}>
    <div className="gene-surface" ref={surface} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setLens(false)}>
      {still || failed || !palette ? <StillHelix /> : <Canvas camera={{ position: [0, 2.5, 10.5], fov: 45 }} dpr={1} gl={{ antialias: true }} fallback={<StillHelix />} onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", () => setFailed(true), { once: true }); }}>
        <ambientLight intensity={0.65} /><directionalLight position={[2, 5, 5]} intensity={2} />
        <Environment resolution={64}><Lightformer intensity={2} position={[0, 5, 2]} scale={[12, 8, 1]} color={palette.light} /><Lightformer intensity={1} position={[-4, 0, -2]} scale={[10, 3, 1]} color={palette.secondary} /></Environment>
        <HelixModel palette={palette} onReady={() => setReady(true)} />
      </Canvas>}
      <span className="gene-view-label">Schematic, not to scale</span>
      {lens && !still && <div className="gene-lens"><span>Changed position</span><strong>{variant?.reference ?? "?"} → {variant?.alternate ?? "?"}</strong><small>Neighbouring bases: {p.story?.sequenceContext ? "source sequence" : "not available"}</small></div>}
    </div>
    <div className="gene-position-panel"><div><h3>{p.gene} · {p.accession}</h3><p className="data-note">The marked point is schematic, not a measured gene location.</p></div>
      <div>{variant && <Claim text={`${p.gene} position ${variant.position}; reference ${variant.reference}; alternate ${variant.alternate}.`} sourceIds={["clinvar-" + p.caseId]} />}<p className="data-note">{variant?.assembly ?? "Assembly not available"} · chromosome {variant?.chromosome ?? "not available"}</p></div>
    </div>
  </section>;
}