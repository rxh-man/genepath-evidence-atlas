import { ClawBio, PoweredByClawBio } from "./clawbio-logo";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Menu,
  X,
  BookOpen,
  Network,
  Database,
  Boxes,
  Download,
  Building2,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./visuals";
import { AskDrawer } from "./story-addendum";
import { EvidenceProvider } from "./evidence-drawer";
import { ProfileProvider, useProfile } from "./profile-context";
import { LanguageProvider, LanguageSwitcher, TranslationBadge, useLang } from "@/lib/genepath/i18n";

const mainLinks = [
  { to: "/upload" as const, label: "Start input", key: "nav.upload" },
  { to: "/story" as const, label: "Story", key: "nav.story" },
  { to: "/samples" as const, label: "Samples", key: "nav.samples" },
  { to: "/run" as const, label: "Walkthrough", key: "nav.run" },
  { to: "/evidence" as const, label: "Evidence", key: "nav.evidence" },
  { to: "/clinician" as const, label: "For clinicians", key: "nav.clinician" },
  { to: "/family" as const, label: "Family view", key: "nav.family" },
];
const moreLinks = [
  { to: "/cf" as const, label: "CF knowledge hub", icon: BookOpen },
  { to: "/ask" as const, label: "GENEPATH Conversational AI", icon: BookOpen },
  { to: "/architecture" as const, label: "Architecture", icon: Network },
  { to: "/cf-checklist" as const, label: "CF family questions", icon: BookOpen },
  { to: "/agents" as const, label: "Agents", icon: Workflow },
  { to: "/sources" as const, label: "Sources, Qatar first", icon: Database },
  { to: "/pitch" as const, label: "The pitch", icon: BookOpen },
  { to: "/cases" as const, label: "Public cases", icon: Network },
  { to: "/evidence-data" as const, label: "Public data", icon: Database },
  { to: "/skills" as const, label: "ClawBio skills", icon: Boxes },
  { to: "/about" as const, label: "The hospital path", icon: Building2 },
  { to: "/downloads" as const, label: "Downloads", icon: Download },
];
export function SiteShell({ children }: { children: ReactNode }) {
  return <LanguageProvider><Shell>{children}</Shell></LanguageProvider>;
}
function Shell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const { t } = useLang();
  return (
    <ProfileProvider>
      <EvidenceProvider>
        <header className="site-header">
          <div className="header-inner">
            <Link
              to="/"
              className="brand"
              onClick={() => setMenu(false)}
              aria-label="GENEPATH home"
            >
              <BrandMark />
              <span>
                GENEPATH<span className="brand-dot">.</span>
              </span>
            </Link>
            <nav className="header-nav" aria-label="Main navigation">
              {mainLinks.map((l) => (
                <Link key={l.to} to={l.to} activeOptions={{ exact: true }}>
                  {t(l.key)}
                </Link>
              ))}
            </nav>
            <div className="header-actions">
              <LanguageSwitcher />
              <PoweredByClawBio prominent />
              <span className="public-badge">
                <span className="status-dot" />
                PUBLIC RECORDS
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={menu ? "Close navigation" : "Open navigation"}
                aria-expanded={menu}
                onClick={() => setMenu((v) => !v)}
              >
                {menu ? <X /> : <Menu />}
              </Button>
            </div>
            {menu && (
              <nav className="menu-panel" aria-label="More pages">
                <div className="mobile-links">
                  {mainLinks.map((l) => (
                    <Link key={l.to} to={l.to} onClick={() => setMenu(false)}>
                      {t(l.key)}
                      <ArrowUpRight className="ml-auto size-3" />
                    </Link>
                  ))}
                </div>
                {moreLinks.map((l) => (
                  <Link key={l.to} to={l.to} onClick={() => setMenu(false)}>
                    <l.icon className="size-4" />
                    {l.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </header>
        <div className="track-strip"><div className="container"><span>SIDRA MEDICINE · GENEPATH</span><strong>Track 1: rare and paediatric disease</strong><Link to="/upload">Start with an input<ArrowUpRight className="size-3" /></Link></div></div>
        <div className="prototype-banner"><div className="container">{t("banner")}</div></div>
        <main>{children}</main>
        <AskDrawer />
        <footer className="site-footer">
          <div className="container">
            <div className="footer-top">
              <div className="footer-brand">
                GENEPATH<span className="brand-dot">.</span>
                <p>Evidence before conclusions.</p>
                <PoweredByClawBio prominent />
              </div>
              <nav className="footer-links" aria-label="Footer navigation">
                <Link to="/upload">Start input</Link>
                <Link to="/story">Family-first story</Link>
                <Link to="/samples">Public samples</Link>
                <Link to="/cf-checklist">CF family questions</Link>
                <Link to="/agents">Agents</Link>
                <Link to="/sources">Sources</Link>
                <Link to="/pitch">The pitch</Link>
                <Link to="/business">How this could become a service</Link>
                <Link to="/evidence-data">Public data</Link>
                <Link to="/skills"><ClawBio /> skills</Link>
                <Link to="/about">The hospital path</Link>
                <Link to="/downloads">Downloads</Link>
              </nav>
            </div>
            <div className="footer-bottom">
              <div>
                <p>{t("footer.device")}</p>
                <TranslationBadge />
                <p>
                  Built from public genetic records. No patient data is used. Each case is a profile
                  constructed from public variant records, not a real patient.{" "}
                  <Link className="footer-credit" to="/skills">
                    Built with <ClawBio /> skills. Each skill's licence is listed on /skills.{" "}
                    <ArrowUpRight className="inline size-2.5" />
                  </Link>
                </p>
              </div>
              <p className="footer-event">
                Agents for Precision Health · Sidra Medicine, Doha
                <br />5 &amp; 6 December 2026 · Track 1: rare and paediatric disease
              </p>
            </div>
          </div>
        </footer>
      </EvidenceProvider>
    </ProfileProvider>
  );
}
