import { describe, expect, it } from "vitest";
import { validateExternalUrl } from "../../src/lib/links";

describe("validateExternalUrl", () => {
  it("accepts a plain https URL", () => {
    expect(validateExternalUrl("https://example.com/report")).toBeNull();
  });
  it.each([
    ["http://example.com", "https"],
    ["not a url", "valid"],
    ["", "valid"],
    ["https://user:pw@example.com/", "credentials"],
    ["https://localhost/x", "local"],
    ["https://127.0.0.1/x", "local"],
    ["https://192.168.1.4/x", "local"],
    ["https://printer.local/x", "local"],
    ["javascript:alert(1)", "https"],
  ])("rejects %s", (url, why) => {
    expect(validateExternalUrl(url)).toContain(why);
  });
});
