import { describe, expect, it } from "vitest";
import { contrastRatio, formatOklch, parseOklch } from "../src/lib/dev/oklch";
import { parseThemeCss, toCssSnippet, updateThemeCss } from "../src/lib/dev/theme-css";
import { overrideCss } from "../src/lib/dev/tuner-store";

const CSS = `@theme inline {
  --color-ai: var(--ai);
}

:root {
  --radius: 0.375rem;
  /* Primary: 藍 */
  --primary: oklch(0.42 0.12 258);
  --ai: oklch(0.52 0.2 295);
  --ai-foreground: oklch(0.42 0.17 295);
}

.dark {
  --primary: oklch(0.7 0.11 258);
  --border: oklch(1 0 0 / 10%);
}
`;

describe("oklch", () => {
  it("読み書きが往復する（透明度・% 表記も）", () => {
    expect(parseOklch("oklch(1 0 0 / 10%)")).toEqual({ l: 1, c: 0, h: 0, alpha: "10%" });
    expect(parseOklch("oklch(42% 0.12 258)")?.l).toBeCloseTo(0.42);
    expect(formatOklch(parseOklch("oklch(0.42 0.12 258)")!)).toBe("oklch(0.42 0.12 258)");
    expect(parseOklch("#fff")).toBeNull();
  });

  it("白黒のコントラストは 21", () => {
    expect(contrastRatio(parseOklch("oklch(1 0 0)")!, parseOklch("oklch(0 0 0)")!)).toBeCloseTo(21, 0);
  });
});

describe("theme.css", () => {
  it(":root と .dark のトークンだけを読む（@theme inline は対象外）", () => {
    const t = parseThemeCss(CSS);
    expect(t.light).toEqual({
      "--radius": "0.375rem",
      "--primary": "oklch(0.42 0.12 258)",
      "--ai": "oklch(0.52 0.2 295)",
      "--ai-foreground": "oklch(0.42 0.17 295)",
    });
    expect(t.dark["--border"]).toBe("oklch(1 0 0 / 10%)");
  });

  it("値だけを書き換え、コメントや似た名前（--ai と --ai-foreground）は壊さない", () => {
    const out = updateThemeCss(CSS, { light: { "--ai": "oklch(0.5 0.2 200)" }, dark: {} });
    expect(out).toContain("  --ai: oklch(0.5 0.2 200);");
    expect(out).toContain("--ai-foreground: oklch(0.42 0.17 295);");
    expect(out).toContain("/* Primary: 藍 */");
    expect(out).toContain("--color-ai: var(--ai);");
  });

  it("ブロックにないトークンは末尾に足す", () => {
    const out = updateThemeCss(CSS, { light: {}, dark: { "--radius": "0.5rem" } });
    expect(parseThemeCss(out).dark["--radius"]).toBe("0.5rem");
    expect(parseThemeCss(out).light["--radius"]).toBe("0.375rem");
  });

  it("ブロックを壊す値は拒否する", () => {
    expect(() => updateThemeCss(CSS, { light: { "--primary": "red; } body { color: red" } })).toThrow();
  });

  it("コピー用の CSS", () => {
    expect(toCssSnippet({ light: { "--primary": "oklch(0.5 0.1 200)" }, dark: {} })).toBe(":root {\n  --primary: oklch(0.5 0.1 200);\n}");
  });
});

describe("overrideCss", () => {
  it("ダークに別の値があるトークンのライト変更は、ダークに漏らさない", () => {
    const base = parseThemeCss(CSS);
    const css = overrideCss(base, { light: { "--primary": "X", "--ai": "Y" }, dark: {} });
    expect(css).toContain(":root:not(.dark) { --primary: X; }");
    expect(css).toContain(":root:root { --ai: Y; }");
  });
});
