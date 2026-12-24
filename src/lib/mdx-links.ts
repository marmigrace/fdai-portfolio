import { classifyHref, validateExternalUrl } from "./links";

/** Every link target in MDX: markdown links, reference definitions, autolinks and JSX href attributes. */
export function extractLinks(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)/g)) out.push(m[1] as string);
  for (const m of text.matchAll(/\bhref\s*=\s*["']([^"']*)["']/gi)) out.push(m[1] as string);
  for (const m of text.matchAll(/<([a-z][a-z0-9+.-]*:[^>\s]*)>/gi)) out.push(m[1] as string);
  for (const m of text.matchAll(/^[ \t]*\[[^\]\n]+\]:[ \t]*<?(\S+?)>?[ \t]*$/gm)) out.push(m[1] as string);
  return out;
}

/** Returns a list of problems; empty means every link is safe and resolves. `routes` are the known internal paths. */
export function checkMdxLinks(text: string, routes: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  for (const href of extractLinks(text)) {
    const kind = classifyHref(href);
    if (kind === "unsafe") problems.push(`unsafe link: ${href}`);
    else if (kind === "external") {
      const p = validateExternalUrl(href);
      if (p) problems.push(p);
    } else if (!href.startsWith("#")) {
      const path = href.split(/[?#]/)[0] as string;
      if (!routes.has(path)) problems.push(`unresolved internal link: ${href}`);
    }
  }
  return problems;
}
