import { shuffle } from "./shuffle";

export const MIN_LINES = 2;
export const MAX_LINES = 8;

export interface Amidakuji {
  /** rungs[row][i] is true when lines i and i + 1 are joined on that row. */
  rungs: boolean[][];
  /** Whether the result at each bottom position is a win. */
  results: boolean[];
}

export function createAmidakuji(
  lines: number,
  winners: number,
  random = Math.random,
): Amidakuji {
  const gaps = Array.from({ length: lines - 1 }, (_, i) => i);
  const rungs = Array.from({ length: Math.max(8, lines * 2) }, () => {
    const row = Array<boolean>(lines - 1).fill(false);
    // Visit the gaps in random order so no side of the ladder gets more rungs.
    // Neighbouring rungs on one row would make the path ambiguous.
    for (const i of shuffle(gaps, random)) {
      if (!row[i - 1] && !row[i + 1]) row[i] = random() < 0.4;
    }
    return row;
  });
  const results = shuffle(
    Array.from({ length: lines }, (_, i) => i < winners),
    random,
  );
  return { rungs, results };
}

/** Line index occupied before the first row and after each row. */
export function tracePath(rungs: boolean[][], start: number): number[] {
  const path = [start];
  let position = start;
  for (const row of rungs) {
    if (row[position]) position += 1;
    else if (row[position - 1]) position -= 1;
    path.push(position);
  }
  return path;
}
