import type { MDXComponents } from "mdx/types";
import { classifyHref } from "./src/lib/links";

/**
 * Links in authored MDX: external http(s) always get rel="noopener noreferrer";
 * internal links pass through; any other scheme is rendered as plain text, never as a link.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    a: ({ href = "", children }) => {
      const kind = classifyHref(href);
      if (kind === "unsafe") return <span>{children}</span>;
      return kind === "external" ? (
        <a href={href} rel="noopener noreferrer">{children}</a>
      ) : (
        <a href={href}>{children}</a>
      );
    },
    ...components,
  };
}
