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
import { EvidenceProvider } from "./evidence-drawer";
import { canViewFamily, type DemoApproval } from "@/lib/genepath/rules";

const DemoContext = createContext<{
  approval: DemoApproval | null;
  approve: () => void;
  revoke: () => void;
}>({ approval: null, approve: () => {}, revoke: () => {} });
export function useDemo() {
  const context = useContext(DemoContext);
  return { ...context, unlocked: canViewFamily(context.approval, "GP-DEMO-001") };
}
const mainLinks = [
  { to: "/" as const, label: "Overview" },
  { to: "/agents" as const, label: "Agents" },
  { to: "/run" as const, label: "Walkthrough" },
  { to: "/evidence" as const, label: "Evidence" },
  { to: "/clinician" as const, label: "For clinicians" },
  { to: "/family" as const, label: "Family view" },
];
const moreLinks = [
  { to: "/sources" as const, label: "Sources, Qatar first", icon: Database },
  { to: "/pitch" as const, label: "The pitch", icon: BookOpen },
  { to: "/cases" as const, label: "Fictional cases", icon: Network },
  { to: "/evidence-data" as const, label: "Public data", icon: Database },
  { to: "/skills" as const, label: "ClawBio skills", icon: Boxes },
  { to: "/about" as const, label: "The hospital path", icon: Building2 },
  { to: "/downloads" as const, label: "Downloads", icon: Download },
];
export function SiteShell({ children }: { children: ReactNode }) {
  const [approval, setApproval] = useState<DemoApproval | null>(null);
  const [menu, setMenu] = useState(false);
  return (
    <DemoContext.Provider
      value={{
        approval,
        approve: () =>
          setApproval({
            runId: "GP-DEMO-001",
            clinician: "Dr Noor, fictional clinician",
            fictional: true,
          }),
        revoke: () => setApproval(null),
      }}
    >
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
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="header-actions">
              <span className="demo-badge">
                <span className="status-dot" />
                DEMO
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
                      {l.label}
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
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container">
            <div className="footer-top">
              <div className="footer-brand">
                GENEPATH<span className="brand-dot">.</span>
                <p>Evidence before conclusions.</p>
              </div>
              <nav className="footer-links" aria-label="Footer navigation">
                <Link to="/agents">Agents</Link>
                <Link to="/sources">Sources</Link>
                <Link to="/pitch">The pitch</Link>
                <Link to="/evidence-data">Public data</Link>
                <Link to="/skills">ClawBio skills</Link>
                <Link to="/about">The hospital path</Link>
                <Link to="/downloads">Downloads</Link>
              </nav>
            </div>
            <div className="footer-bottom">
              <div>
                <p>Synthetic demo data. Research prototype, not a medical device.</p>
                <p>
                  Public references and fictional cases only. No personal data collected.{" "}
                  <Link className="footer-credit" to="/skills">
                    Powered in part by ClawBio · MIT licensed{" "}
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
    </DemoContext.Provider>
  );
}
