import logo from "@/assets/clawbio-logo.png.asset.json";

export function ClawBioLogo() {
  return <img src={logo.url} alt="" aria-hidden="true" className="clawbio-mark inline-block dark:invert" />;
}

export function PoweredByClawBio({ prominent = false }: { prominent?: boolean }) {
  return <a className={`clawbio-credit${prominent ? " clawbio-prominent" : ""}`} href="https://clawbio.ai" target="_blank" rel="noreferrer" aria-label="Powered by ClawBio">Powered by <ClawBio /></a>;
}

export function ClawBio() {
  return <span className="whitespace-nowrap"><ClawBioLogo />ClawBio</span>;
}
