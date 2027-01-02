import { useRef, useState, type PointerEvent } from "react";
import { useTranslations, type Lang } from "../i18n/ui";
import { canExtend, isZipSolved, ZIP_PUZZLES, ZIP_SIZE } from "../lib/zip";

export default function Zip({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [index, setIndex] = useState(0);
  const [path, setPath] = useState<number[]>([]);
  // Several pointer moves can arrive before React re-renders.
  const pathRef = useRef<number[]>([]);
  const dragging = useRef(false);

  const puzzle = ZIP_PUZZLES[index];
  const solved = isZipSolved(puzzle, path);

  function update(next: number[]) {
    pathRef.current = next;
    setPath(next);
  }

  /** Extends the route to `cell`, or rewinds it to `cell` if already on it. */
  function visit(cell: number) {
    const current = pathRef.current;
    if (isZipSolved(puzzle, current)) return;
    const at = current.indexOf(cell);
    if (at !== -1) update(current.slice(0, at + 1));
    else if (canExtend(puzzle, current, cell)) update([...current, cell]);
  }

  function onPointerMove(e: PointerEvent) {
    if (!dragging.current) return;
    // Touch keeps targeting the first cell, so look up what is under the finger.
    const cell = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-cell]")?.dataset.cell;
    if (cell !== undefined) visit(Number(cell));
  }

  const center = (cell: number) =>
    `${(cell % ZIP_SIZE) + 0.5},${Math.floor(cell / ZIP_SIZE) + 0.5}`;

  return (
    <div className="max-w-xs mx-auto">
      <div
        role="group"
        aria-label={t("game.selectPuzzle")}
        className="mb-4 grid grid-cols-5 gap-2"
      >
        {ZIP_PUZZLES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setIndex(i);
              update([]);
            }}
            aria-pressed={index === i}
            className={`ink-btn ${index === i ? "ink-btn-active" : ""}`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p
          role="status"
          className="font-bold text-emerald-700 dark:text-emerald-400"
        >
          {solved ? t("game.solved") : ""}
        </p>
        <button type="button" onClick={() => update([])} className="ink-btn">
          {t("game.reset")}
        </button>
      </div>

      <div
        className="ink-card relative grid touch-none select-none grid-cols-5 overflow-hidden"
        onPointerDown={() => (dragging.current = true)}
        onPointerMove={onPointerMove}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onPointerLeave={() => (dragging.current = false)}
      >
        {Array.from({ length: ZIP_SIZE * ZIP_SIZE }, (_, cell) => {
          const number = puzzle.indexOf(cell) + 1;
          const onPath = path.includes(cell);
          return (
            <button
              key={cell}
              type="button"
              data-cell={cell}
              onPointerDown={() => visit(cell)}
              // detail is 0 for keyboard activation; pointers are handled above.
              onClick={(e) => e.detail === 0 && visit(cell)}
              aria-pressed={onPath}
              aria-label={`${t("game.cellAria")
                .replace("{row}", String(Math.floor(cell / ZIP_SIZE) + 1))
                .replace("{col}", String((cell % ZIP_SIZE) + 1))}${
                number ? ` (${number})` : ""
              }`}
              className={`flex aspect-square items-center justify-center border border-gray-300 dark:border-gray-700 ${
                onPath ? "bg-amber-100 dark:bg-amber-900/40" : ""
              }`}
            >
              {number > 0 && (
                <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 font-black text-white dark:bg-white dark:text-gray-900">
                  {number}
                </span>
              )}
            </button>
          );
        })}
        <svg
          viewBox={`0 0 ${ZIP_SIZE} ${ZIP_SIZE}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polyline
            points={path.map(center).join(" ")}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={0.28}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.85}
          />
        </svg>
      </div>
    </div>
  );
}
