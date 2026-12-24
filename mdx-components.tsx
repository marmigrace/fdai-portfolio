import type { MDXComponents } from "mdx/types";

/** External links in authored MDX always get rel="noopener noreferrer". */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    a: ({ href, children }) => (
      <a href={href} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}>
        {children}
      </a>
    ),
    ...components,
  };
}
