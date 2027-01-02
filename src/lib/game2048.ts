export const SIZE = 4;

export type Direction = "up" | "down" | "left" | "right";
/** Row-major tile values; 0 is an empty cell. */
export type Tiles = readonly number[];

/** Cell indexes of each row or column, starting from the edge moved towards. */
function lines(direction: Direction): number[][] {
  return Array.from({ length: SIZE }, (_, i) =>
    Array.from({ length: SIZE }, (_, j) => {
      const k =
        direction === "right" || direction === "down" ? SIZE - 1 - j : j;
      return direction === "left" || direction === "right"
        ? i * SIZE + k
        : k * SIZE + i;
    }),
  );
}

export function move(tiles: Tiles, direction: Direction) {
  const next = [...tiles];
  let gained = 0;
  for (const line of lines(direction)) {
    const values = line.map((i) => tiles[i]).filter(Boolean);
    const merged: number[] = [];
    for (let i = 0; i < values.length; i++) {
      // A tile produced by a merge cannot merge again in the same move.
      if (values[i] === values[i + 1]) {
        merged.push(values[i] * 2);
        gained += values[i] * 2;
        i++;
      } else {
        merged.push(values[i]);
      }
    }
    line.forEach((cell, i) => (next[cell] = merged[i] ?? 0));
  }
  const moved = next.some((value, i) => value !== tiles[i]);
  return { tiles: next as Tiles, gained, moved };
}

/** Puts a 2 (or sometimes a 4) on a random empty cell. */
export function addTile(tiles: Tiles, random = Math.random): Tiles {
  const empty = tiles.flatMap((value, i) => (value ? [] : [i]));
  if (!empty.length) return tiles;
  const next = [...tiles];
  next[empty[Math.floor(random() * empty.length)]] = random() < 0.9 ? 2 : 4;
  return next;
}

export function newGame(random = Math.random): Tiles {
  return addTile(addTile(Array<number>(SIZE * SIZE).fill(0), random), random);
}

export function canMove(tiles: Tiles): boolean {
  return (["up", "down", "left", "right"] as const).some(
    (direction) => move(tiles, direction).moved,
  );
}
