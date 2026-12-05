import { useState } from "react";
import { Clipboard, Printer, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cfQuestions, matchingQuestions } from "@/lib/genepath/cf-rules";

function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) {
  return <div className="sample-filter"><label>{label}</label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem>{options.map(([key, text]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}</SelectContent></Select></div>;
}
export function CfChecklistPage() {
  const [age, setAge] = useState("all");
  const [topic, setTopic] = useState("all");
  const [stage, setStage] = useState("all");
  const [building, setBuilding] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const visible = matchingQuestions(age, topic, stage);
  const chosen = cfQuestions.filter((question) => selected.includes(question.id));
  function copy() {
    const field = document.createElement("textarea");
    field.value = chosen.map((question) => `${question.group}: ${question.text}\nWhy it matters: ${question.why}\nSource to add: ${question.source}, ${question.year}`).join("\n\n");
    field.className = "sr-only";
    document.body.append(field);
    field.select();
    try { setStatus(document.execCommand("copy") ? "Question list copied." : "Copy was unavailable. The selected question list remains below for printing or manual copying."); }
    catch { setStatus("Copy was unavailable. The selected question list remains below for printing or manual copying."); }
    finally { field.remove(); }
  }
  return <>
    <div className="page-heading print:hidden"><div className="container"><div className="eyebrow">CF family questions · public-record example</div><h1>Questions a family can ask the care team</h1><p>A question list, not a care plan.</p></div></div>
    <div className="container page-content">
      <div className="print:hidden">
        <p className="notice">Public-record example only. No personal genetic results or medical details are requested. Choices stay on this page; nothing is saved or sent.</p>
        <section className="care-section"><h2>Build my question list</h2><div className="grid gap-5 md:grid-cols-3"><Choice label="My child's age band" value={age} onChange={setAge} options={[["baby", "Baby"], ["child", "Child"], ["teen", "Young person"]]} /><Choice label="What the family wants to know" value={topic} onChange={setTopic} options={[["testing", "Testing"], ["treatment", "Treatment"], ["daily", "Daily care"], ["support", "Support"]]} /><Choice label="Where we are in care" value={stage} onChange={setStage} options={[["starting", "Starting tests"], ["planning", "Discussing care"], ["ongoing", "Ongoing care"]]} /></div><div className="mt-6"><Button onClick={() => setBuilding(true)}><ListChecks />Build my question list</Button></div></section>
        { ["Testing", "Treatment", "Daily care", "Support"].map((group) => {
          const questions = visible.filter((question) => question.group === group);
          return questions.length ? <section className="care-section" key={group}><h2>{group}</h2>{questions.map((question) => <div key={question.id} className="border-b border-border py-5"><div className="flex items-start gap-3">{building && <Checkbox id={question.id} aria-label={question.text} checked={selected.includes(question.id)} onCheckedChange={(checked) => setSelected((current) => checked ? [...current, question.id] : current.filter((id) => id !== question.id))} />}<label htmlFor={building ? question.id : undefined} className="font-semibold">{question.text}</label></div><p>Why it matters: {question.why}</p><p className="data-note">Source to add: {question.source}, {question.year}</p></div>)}</section> : null;
        })}
        {!visible.length && <p className="notice">No checklist questions match these choices.</p>}
      </div>
      {building && <section className="care-section"><h2>My question list</h2>{chosen.length ? <ol className="list-decimal space-y-4 pl-6">{chosen.map((question) => <li key={question.id}><strong>{question.text}</strong><p>{question.why}</p><p className="data-note">Source to add: {question.source}, {question.year}</p></li>)}</ol> : <p>Tick questions to include in the list.</p>}<div className="mt-6 flex flex-wrap gap-3 print:hidden"><Button variant="outline" disabled={!chosen.length} onClick={copy}><Clipboard />Copy question list</Button><Button disabled={!chosen.length} onClick={() => window.print()}><Printer />Print question list</Button></div><p role="status" className="data-note print:hidden">{status}</p></section>}
      <div className="print:hidden">
        <section className="care-section"><h2>Understanding the tests</h2><div className="grid gap-8 md:grid-cols-2"><article><h3>Sweat test</h3><p>A sweat test collects a small amount of sweat.</p><p>It measures the amount of chloride, a part of salt, in the sweat.</p><p>The care team explains the result alongside other findings.</p><p>A public CFTR record is not a sweat-test result.</p><p className="data-note">Source to add: Cystic Fibrosis Foundation sweat test information, year pending</p><span className="pill warning">Not yet verified</span></article><article><h3>Newborn screening</h3><p>Newborn screening is an early check, not a complete explanation.</p><p>CF screening looks for signs that further testing may be needed.</p><p>The exact screening steps depend on the local programme.</p><p>The care team explains any follow-up; Qatar coverage is not verified here.</p><p className="data-note">Source to add: Cystic Fibrosis Foundation newborn screening information, year pending</p><span className="pill warning">Not yet verified</span></article></div></section>
        <section className="care-section"><h2>Latest public updates</h2><p>Feed not connected yet. Sources to add: PubMed search output and the Cystic Fibrosis Foundation news page, with access date.</p></section>
      </div>
    </div>
  </>;
}