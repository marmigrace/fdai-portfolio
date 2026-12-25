import avatar from "../../assets/readme/avatar.png";
import dogs from "../../assets/readme/obie-and-yuki.jpg";
import { loadCatalogue } from "../lib/catalogue";
import { StatusBadge } from "./status";

export default function Home() {
  const items = loadCatalogue();
  return (
    <>
      <div className="hero">
        <div>
          <p className="eyebrow">Forward-Deployed AI Lab</p>
          <h1>Project catalogue</h1>
          <p className="tagline">Every lab project in one honest catalogue, with the evidence on show.</p>
          <p className="pill">Evidence or it waits</p>
        </div>
        <div className="portrait">
          <img src={avatar.src} width={avatar.width} height={avatar.height} alt="Marmi's avatar, a marker caricature" />
        </div>
      </div>
      <p className="note" role="note">Synthetic examples only. Nothing here is a real project result.</p>
      <ul className="grid">
        {items.map(({ manifest: m, assessment }) => (
          <li key={m.name}>
            <article className="card">
              <h2>{m.caseStudy ? <a href={`/projects/${m.caseStudy}/`}>{m.name}</a> : m.name}</h2>
              <p>
                <StatusBadge state={assessment.state} /> <span className="declared">Declared: {m.status}</span>
              </p>
              <p>{m.summary}</p>
              {m.caseStudy ? null : <p>No case study yet: evidence is required first.</p>}
            </article>
          </li>
        ))}
      </ul>
      <figure className="dogs">
        <img src={dogs.src} width={dogs.width} height={dogs.height} loading="lazy" alt="Watercolour: Yuki, cream with red speckles, looks up while Obie, black and tan, on a stool straightens one of three framed pictures." />
        <figcaption>Obie hangs the work. Yuki says when it&apos;s straight. Illustration AI-generated with Gemini.</figcaption>
      </figure>
    </>
  );
}
