import { contrastRatio, fromHex } from "./color";
import { THEMES } from "./themes";

describe.each(Object.entries(THEMES))("%s theme", (_, theme) => {
  const bg = fromHex(theme.bg);
  const vars = theme.vars as Record<string, string>;

  it("has body text at AA contrast", () => {
    expect(contrastRatio(bg, fromHex(theme.ink))).toBeGreaterThanOrEqual(7);
  });

  it("has muted text at AA contrast", () => {
    expect(contrastRatio(bg, fromHex(vars["--muted"]))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("has selected-button text (bg on ink) at AA contrast", () => {
    expect(contrastRatio(fromHex(theme.ink), bg)).toBeGreaterThanOrEqual(4.5);
  });
});
