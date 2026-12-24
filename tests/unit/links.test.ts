import { describe, expect, it } from "vitest";
import { classifyHref, validateExternalUrl } from "../../src/lib/links";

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

describe("classifyHref", () => {
  it.each([
    ["https://example.com/x", "external"],
    ["http://example.com/x", "external"],
    ["/projects/fdai-synthetic-demo/", "internal"],
    ["#main", "internal"],
    ["javascript:alert(1)", "unsafe"],
    ["JaVaScRiPt:alert(1)", "unsafe"],
    [" \tjava\nscript:alert(1)", "unsafe"],
    ["data:text/html,hi", "unsafe"],
    ["vbscript:x", "unsafe"],
    ["mailto:a@b.co", "unsafe"],
    ["//evil.example/x", "unsafe"],
    ["relative/path", "unsafe"],
    ["", "unsafe"],
  ])("%j is %s", (href, kind) => {
    expect(classifyHref(href)).toBe(kind);
  });
});
