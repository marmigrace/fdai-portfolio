import { loadCatalogue } from "../lib/catalogue";
import { StatusBadge } from "./status";

export default function Home() {
  const items = loadCatalogue();
  return (
    <>
      <h1>Project catalogue</h1>
      <p className="note" role="note">Synthetic examples only. Nothing here is a real project result.</p>
      <ul className="grid">
        {items.map(({ manifest: m, assessment }) => (
          <li key={m.name}>
            <article className="card">
              <h2>{m.caseStudy ? <a href={`/projects/${m.caseStudy}/`}>{m.name}</a> : m.name}</h2>
              <p>
                <StatusBadge state={assessment.state} /> <span>Declared: {m.status}</span>
              </p>
              <p>{m.summary}</p>
              {m.caseStudy ? null : <p>No case study yet: evidence is required first.</p>}
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
