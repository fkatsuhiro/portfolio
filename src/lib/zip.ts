export const ZIP_SIZE = 5;

/** A puzzle lists the cell index (row * 5 + col) of the numbers 1, 2, 3… */
export type ZipPuzzle = readonly number[];

// Each has exactly one solution (checked in games.test.ts). Easier ones first.
export const ZIP_PUZZLES: readonly ZipPuzzle[] = [
  [18, 8, 11, 7, 17, 20, 16],
  [8, 13, 6, 11, 14, 15, 18],
  [8, 12, 13, 22, 10, 20, 6],
  [16, 11, 13, 22, 12, 8],
  [24, 21, 13, 6, 17, 4],
  [12, 6, 7, 17, 2, 4],
  [6, 13, 5, 12, 19, 16],
  [10, 2, 6, 18, 16, 14],
  [16, 13, 3, 11, 6, 24],
  [6, 18, 12, 9, 14, 4],
];

export function isAdjacent(a: number, b: number): boolean {
  const rows = Math.abs(Math.floor(a / ZIP_SIZE) - Math.floor(b / ZIP_SIZE));
  const cols = Math.abs((a % ZIP_SIZE) - (b % ZIP_SIZE));
  return rows + cols === 1;
}

/** Whether the path may be extended to `cell`. */
export function canExtend(
  puzzle: ZipPuzzle,
  path: readonly number[],
  cell: number,
): boolean {
  if (path.length === 0) return cell === puzzle[0];
  const head = path[path.length - 1];
  if (!isAdjacent(head, cell) || path.includes(cell)) return false;
  // The last number ends the route, and numbers must be visited in order.
  if (head === puzzle[puzzle.length - 1]) return false;
  const number = puzzle.indexOf(cell);
  return (
    number === -1 || number === path.filter((c) => puzzle.includes(c)).length
  );
}

export function isZipSolved(
  puzzle: ZipPuzzle,
  path: readonly number[],
): boolean {
  return (
    path.length === ZIP_SIZE * ZIP_SIZE &&
    path[path.length - 1] === puzzle[puzzle.length - 1]
  );
}

/** Number of distinct solutions, counting no further than `limit`. */
export function countSolutions(puzzle: ZipPuzzle, limit = 2): number {
  let found = 0;
  const path = [puzzle[0]];
  const search = () => {
    if (isZipSolved(puzzle, path)) {
      found += 1;
      return;
    }
    for (let cell = 0; cell < ZIP_SIZE * ZIP_SIZE && found < limit; cell++) {
      if (!canExtend(puzzle, path, cell)) continue;
      path.push(cell);
      search();
      path.pop();
    }
  };
  search();
  return found;
}
