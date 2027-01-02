export const COLS = 7;
export const ROWS = 6;

export type Player = 1 | 2;
/** Row-major, row 0 at the top. 0 is an empty cell. */
export type Board = readonly (Player | 0)[];

export const emptyBoard = (): Board => Array<0>(COLS * ROWS).fill(0);

/** Returns the board after dropping a disc, or null when the column is full. */
export function drop(board: Board, col: number, player: Player): Board | null {
  for (let row = ROWS - 1; row >= 0; row--) {
    const index = row * COLS + col;
    if (board[index] === 0) {
      const next = [...board];
      next[index] = player;
      return next;
    }
  }
  return null;
}

/** Cells of the first line of four or more, or null. */
export function findWin(board: Board): number[] | null {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const player = board[row * COLS + col];
      if (!player) continue;
      for (const [dr, dc] of directions) {
        const line: number[] = [];
        let r = row;
        let c = col;
        while (
          r >= 0 &&
          r < ROWS &&
          c >= 0 &&
          c < COLS &&
          board[r * COLS + c] === player
        ) {
          line.push(r * COLS + c);
          r += dr;
          c += dc;
        }
        if (line.length >= 4) return line;
      }
    }
  }
  return null;
}
