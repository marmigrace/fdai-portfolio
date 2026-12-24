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
