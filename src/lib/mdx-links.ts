import { createProcessor } from "@mdx-js/mdx";
import { classifyHref, validateExternalUrl } from "./links";

interface Attr { type: string; name?: string; value?: unknown }
interface Node {
  type: string;
  url?: string;
  value?: string;
  name?: string | null;
  attributes?: Attr[];
  children?: Node[];
}

export interface FoundLinks {
  hrefs: string[];
  problems: string[];
}

/** The only JSX elements MDX content may use. The current case studies use none: plain Markdown only. */
export const ALLOWED_ELEMENTS: ReadonlySet<string> = new Set(["a", "img"]);
const URL_ATTRS = new Set(["href", "src", "srcset", "xlink:href", "action", "formaction", "data", "poster"]);
const COMMENT_ONLY = /^\s*(?:\/\*[\s\S]*?\*\/\s*)*$/;

/**
 * Parse MDX to its syntax tree and collect every link target. Fails closed: any expression, import/export,
 * element outside ALLOWED_ELEMENTS, spread, event handler or non-literal URL attribute is reported as a problem.
 */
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
    } else if (n.type === "mdxFlowExpression" || n.type === "mdxTextExpression") {
      if (!COMMENT_ONLY.test(n.value ?? "")) found.problems.push("JS expression not allowed in MDX");
    } else if (n.type === "mdxjsEsm") {
      found.problems.push("import/export (ESM) not allowed in MDX");
    } else if (n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement") {
      const tag = n.name ?? "";
      if (n.name && !ALLOWED_ELEMENTS.has(n.name)) found.problems.push(`element <${n.name}> not allowed in MDX`);
      for (const a of n.attributes ?? []) {
        const name = (a.name ?? "").toLowerCase();
        if (a.type === "mdxJsxExpressionAttribute") found.problems.push(`spread attribute on <${tag}>`);
        else if (name.startsWith("on") || name === "srcdoc") found.problems.push(`event handler or srcDoc attribute ${a.name} on <${tag}>`);
        else if (URL_ATTRS.has(name)) {
          if (typeof a.value !== "string") found.problems.push(`non-literal ${a.name} on <${tag}>`);
          else if (name === "srcset") {
            for (const part of a.value.split(",")) found.hrefs.push(part.trim().split(/\s+/)[0] ?? "");
          } else found.hrefs.push(a.value);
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
