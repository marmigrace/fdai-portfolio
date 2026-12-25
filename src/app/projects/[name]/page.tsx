import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadCatalogue, loadGithubMetadata } from "../../../lib/catalogue";
import { StatusBadge } from "../../status";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadCatalogue()
    .filter((i) => i.manifest.caseStudy)
    .map((i) => ({ name: i.manifest.caseStudy as string }));
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  return { title: `Case study: ${(await params).name}` };
}

export default async function CaseStudy({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const item = loadCatalogue().find((i) => i.manifest.caseStudy === name);
  if (!item) notFound();
  const { manifest: m, assessment } = item;
  const e = m.evidence;
  const meta = loadGithubMetadata();
  const repo = meta.repos[m.name];
  const { default: Body } = await import(`../../../../content/case-studies/${name}.mdx`);
  return (
    <article>
      <p className="eyebrow">Case study</p>
      <h1>{m.name}</h1>
      <p className="note" role="note"><strong>Synthetic example.</strong> This is not a real project and its evidence links are placeholders.</p>
      <section className="panel" aria-labelledby="state">
        <h2 id="state">State and evidence</h2>
        <dl>
          <dt>Evidence state</dt>
          <dd><StatusBadge state={assessment.state} /> (declared status: {m.status})</dd>
          <dt>Revision</dt>
          <dd>{e.revision ?? "Not recorded"}</dd>
          <dt>Evidence checked</dt>
          <dd>{e.checkedOn ?? "Not recorded"}</dd>
          <dt>Test status</dt>
          <dd>{e.testStatus ?? "Not recorded"}</dd>
          {repo ? (
            <>
              <dt>GitHub metadata</dt>
              <dd>Default branch {repo.defaultBranch}, last push {repo.pushedAt}. Cached snapshot from {meta.fetchedOn}{meta.stale ? " (stale)" : ""}.</dd>
            </>
          ) : null}
        </dl>
        {assessment.reasons.length ? (
          <ul>{assessment.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        ) : null}
        <h3>Reproduce</h3>
        {e.commands?.length ? <pre><code>{e.commands.join("\n")}</code></pre> : <p>No reproducible commands recorded.</p>}
        <h3>Evidence links</h3>
        {e.evidenceUrls?.length ? (
          <ul>{e.evidenceUrls.map((u) => <li key={u}><a href={u} rel="noopener noreferrer">{u}</a></li>)}</ul>
        ) : <p>No evidence links recorded.</p>}
        <h3>Limitations</h3>
        {e.limitations?.length ? <ul>{e.limitations.map((l) => <li key={l}>{l}</li>)}</ul> : <p>No limitations recorded, so this cannot be called complete.</p>}
      </section>
      <section aria-labelledby="story">
        <h2 id="story">Case study</h2>
        <Body />
      </section>
      <p><a href="/">Back to catalogue</a></p>
    </article>
  );
}
