import { describe, expect, it } from "vitest";
import { createAmidakuji, tracePath } from "./amidakuji";
import { COLOR_SAMPLES, hexToRgb } from "./colors";
import { splitIntoTeams } from "./teams";

describe("amidakuji", () => {
  it("never joins neighbouring rungs and keeps the winner count", () => {
    for (let lines = 2; lines <= 8; lines++) {
      const { rungs, results } = createAmidakuji(lines, 1);
      expect(results).toHaveLength(lines);
      expect(results.filter(Boolean)).toHaveLength(1);
      for (const row of rungs) {
        row.forEach((rung, i) => expect(rung && row[i + 1]).toBeFalsy());
      }
    }
  });

  it("sends every starting line to a different end", () => {
    const { rungs } = createAmidakuji(8, 3);
    const ends = Array.from({ length: 8 }, (_, i) =>
      tracePath(rungs, i).at(-1),
    );
    expect(new Set(ends).size).toBe(8);
  });
});

describe("splitIntoTeams", () => {
  it("places every member once with balanced sizes", () => {
    const members = ["a", "b", "c", "d", "e", "f", "g"];
    const teams = splitIntoTeams(members, 3);
    expect(teams.flat().sort()).toEqual(members);
    expect(teams.map((team) => team.length).sort()).toEqual([2, 2, 3]);
  });
});

describe("colors", () => {
  it("converts hex to RGB", () => {
    expect(hexToRgb("#3B82F6")).toEqual([59, 130, 246]);
  });

  it("has no duplicate samples", () => {
    expect(new Set(COLOR_SAMPLES).size).toBe(COLOR_SAMPLES.length);
  });
});
