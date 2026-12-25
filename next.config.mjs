import createMDX from "@next/mdx";

const withMDX = createMDX();

/** Static export: no server, no runtime credentials. */
export default withMDX({
  output: "export",
  pageExtensions: ["ts", "tsx", "mdx"],
  images: { unoptimized: true },
  trailingSlash: true,
});
