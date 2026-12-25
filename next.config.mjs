import createMDX from "@next/mdx";

const withMDX = createMDX();

/** Static export: no server, no runtime credentials. */
export default withMDX({
  output: "export",
  // Both settings stop `next dev` from editing AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  pageExtensions: ["ts", "tsx", "mdx"],
  images: { unoptimized: true },
  trailingSlash: true,
});
