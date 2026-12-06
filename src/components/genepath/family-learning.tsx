import { useEffect, useState } from "react";
import { familyChapters, type Knowledge } from "@/lib/genepath/addendum-rules";

export function FamilyLearningPath() {
  const [items, setItems] = useState<Knowledge[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/data/cf_knowledge.json", { signal: controller.signal })
      .then((response) => response.json())
      .then(setItems)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return <section className="family-learning" aria-labelledby="family-learning-title">
    <h2 id="family-learning-title">Learning about cystic fibrosis</h2>
    <p className="notice">Qatar and Gulf access to newer treatments is not verified here. Ask your care team.</p>
    <p className="data-note">General public information. These chapters do not interpret the selected record or identify a medicine for anyone.</p>
    {familyChapters(items).map((chapter, index) => <details className="cf-topic" key={chapter.id} data-family-chapter={chapter.id}>
      <summary><span className="chapter-number">{index + 1}.</span> {chapter.title}</summary>
      <ul>{chapter.facts.map((fact) => <li key={fact.id} data-family-fact={fact.id}>
        <p>{fact.text}</p>
        <a className="text-link" href={fact.source_url} target="_blank" rel="noreferrer">{fact.source_name}</a>
        <p className="data-note">Year: {fact.source_year}. Accessed: {fact.accessed}.</p>
      </li>)}</ul>
      {chapter.id === "life" && <div className="life-stage-questions"><h3>Questions for the care team</h3><ul>
        <li><strong>Newborn:</strong> Who explains screening and any follow-up tests?</li>
        <li><strong>Child:</strong> What can we discuss about growth, nursery or school?</li>
        <li><strong>Teenager:</strong> How can a young person take part in care conversations?</li>
        <li><strong>Adult:</strong> Who helps with the move to adult services?</li>
      </ul></div>}
      <p className="data-note">Last checked: {chapter.facts.map((fact) => fact.accessed).sort().at(-1)}. Ask your care team to explain how this applies to your child.</p>
    </details>)}
  </section>;
}