import { createProcessor } from "@mdx-js/mdx";
import { classifyHref, validateExternalUrl } from "./links";

interface Node {
  type: string;
  url?: string;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: Node[];
}

export interface FoundLinks {
  hrefs: string[];
  problems: string[];
}

/** Parse MDX to its syntax tree and collect every link target, plus structural problems (non-literal href, spread on an anchor). */
export function extractLinks(text: string): FoundLinks {
  const found: FoundLinks = { hrefs: [], problems: [] };
  let tree: Node;
  try {
    tree = createProcessor().parse(text) as unknown as Node;
  } catch (e) {
    found.problems.push(`cannot parse MDX: ${(e as Error).message}`);
    return found;
  }
  const walk = (n: Node): void => {
    if ((n.type === "link" || n.type === "definition" || n.type === "image") && typeof n.url === "string") {
      found.hrefs.push(n.url);
    }
    if (n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement") {
      for (const a of n.attributes ?? []) {
        if (a.type === "mdxJsxExpressionAttribute") {
          if (n.name === "a") found.problems.push("spread attribute on an anchor");
        } else if (a.name === "href" || a.name === "src") {
          if (typeof a.value === "string") found.hrefs.push(a.value);
          else found.problems.push(`non-literal ${a.name} on <${n.name}>`);
        }
      }
    }
    n.children?.forEach(walk);
  };
  walk(tree);
  return found;
}

/** Returns a list of problems; empty means every link is safe and resolves. `routes` are the known internal paths. */
export function checkMdxLinks(text: string, routes: ReadonlySet<string>): string[] {
  const { hrefs, problems: structural } = extractLinks(text);
  const problems = [...structural];
  for (const href of hrefs) {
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
