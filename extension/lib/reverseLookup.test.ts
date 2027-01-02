import { describe, expect, it } from "vitest";
import { en } from "../../src/i18n/locales/en";
import { ja } from "../../src/i18n/locales/ja";
import { createLookup } from "./reverseLookup";

describe("createLookup", () => {
  const lookup = createLookup(en);

  it("finds a key by exact text, ignoring extra whitespace", () => {
    expect(createLookup({ a: "Hello world" })("  Hello\n world ")).toEqual([
      "a",
    ]);
  });

  it("returns every key that shares the same text", () => {
    expect(lookup("About")).toEqual(
      expect.arrayContaining(["nav.about", "meta.about.title"]),
    );
  });

  it("matches values with embedded placeholders", () => {
    expect(lookup("Best: 12s")).toContain("game.bestTime");
    expect(createLookup(ja)("3行 4列")).toEqual(["game.cellAria"]);
  });

  it("prefers the most specific pattern", () => {
    const specific = createLookup({ a: "{x} s", b: "Time: {x} s" });
    expect(specific("Time: 3 s")).toEqual(["b"]);
  });

  it("ignores unknown and empty text", () => {
    expect(lookup("not a translation at all")).toEqual([]);
    expect(lookup("   ")).toEqual([]);
    expect(createLookup({ a: "{x}" })("anything")).toEqual([]);
  });
});
