import { describe, expect, it } from "vitest";
import { drop, emptyBoard, findWin, type Board } from "./connectFour";
import { canMove, move, newGame } from "./game2048";
import { canExtend, countSolutions, ZIP_PUZZLES } from "./zip";

function play(columns: number[]): Board {
  return columns.reduce<Board>(
    (board, col, i) => drop(board, col, i % 2 === 0 ? 1 : 2)!,
    emptyBoard(),
  );
}

describe("connect four", () => {
  it.each([
    ["horizontal", [0, 0, 1, 1, 2, 2, 3]],
    ["vertical", [0, 1, 0, 1, 0, 1, 0]],
    ["diagonal", [0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]],
    ["anti-diagonal", [6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3]],
  ])("finds a %s line", (_, columns) => {
    expect(findWin(play(columns))).toHaveLength(4);
    expect(findWin(play(columns.slice(0, -1)))).toBeNull();
  });

  it("rejects a move into a full column", () => {
    expect(drop(play([0, 0, 0, 0, 0, 0]), 0, 1)).toBeNull();
  });
});

describe("2048", () => {
  const row = (...values: number[]) => [...values, ...Array(12).fill(0)];

  it("merges each tile only once per move", () => {
    const result = move(row(2, 2, 2, 2), "left");
    expect(result.tiles).toEqual(row(4, 4, 0, 0));
    expect(result.gained).toBe(8);
  });

  it("merges from the side moved towards", () => {
    expect(move(row(2, 2, 2, 0), "right").tiles).toEqual(row(0, 0, 2, 4));
  });

  it("reports a move that changes nothing", () => {
    expect(move(row(2, 4, 0, 0), "left").moved).toBe(false);
  });

  it("starts with two tiles and detects a stuck board", () => {
    expect(newGame().filter(Boolean)).toHaveLength(2);
    expect(canMove([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2])).toBe(
      false,
    );
  });
});

describe("zip", () => {
  it("has ten puzzles with exactly one solution each", () => {
    expect(ZIP_PUZZLES).toHaveLength(10);
    for (const puzzle of ZIP_PUZZLES) {
      expect(new Set(puzzle).size).toBe(puzzle.length);
      expect(countSolutions(puzzle)).toBe(1);
    }
  });

  it("only lets the route start at 1 and move to a neighbour", () => {
    const puzzle = ZIP_PUZZLES[0];
    expect(canExtend(puzzle, [], puzzle[1])).toBe(false);
    expect(canExtend(puzzle, [], puzzle[0])).toBe(true);
    expect(canExtend(puzzle, [puzzle[0]], puzzle[0] + 2)).toBe(false);
  });
});
