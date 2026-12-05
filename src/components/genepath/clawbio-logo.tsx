import logo from "@/assets/clawbio-logo.png.asset.json";

export function ClawBioLogo() {
  return <img src={logo.url} alt="" aria-hidden="true" className="inline-block h-[1.1em] w-auto align-[-0.15em] mr-1 dark:invert" />;
}

export function ClawBio() {
  return <span className="whitespace-nowrap"><ClawBioLogo />ClawBio</span>;
}
