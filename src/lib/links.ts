/** Offline check for an external URL. Returns an error message, or null when acceptable. */
export function validateExternalUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return `not a valid URL: ${JSON.stringify(value)}`;
  }
  if (url.protocol !== "https:") return `must use https: ${value}`;
  if (url.username || url.password) return `must not contain credentials: ${url.origin}`;
  const host = url.hostname.toLowerCase();
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || isIp) {
    return `must be a public host, not local or an IP address: ${host}`;
  }
  return null;
}

export type HrefKind = "external" | "internal" | "unsafe";

/**
 * Classify a link target. Only http(s) URLs and root-relative or fragment links are usable;
 * every other scheme (javascript:, data:, vbscript:, mailto:...), protocol-relative and bare relative targets are unsafe.
 * Browsers ignore control characters and spaces inside a scheme, so those are removed before looking.
 */
export function classifyHref(href: string): HrefKind {
  const h = [...href].filter((c) => c.charCodeAt(0) > 0x20).join("");
  if (!h) return "unsafe";
  if (/^https?:/i.test(h)) return "external";
  if (h.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(h)) return "unsafe";
  if (h.startsWith("/") || h.startsWith("#")) return "internal";
  return "unsafe";
}
