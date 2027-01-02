import { useRef, useState, type PointerEvent } from "react";
import { useTranslations, type Lang } from "../i18n/ui";
import {
  canExtend,
  isZipSolved,
  ZIP_PUZZLES,
  ZIP_SIZE,
  type ZipPuzzle,
} from "../lib/zip";
import {
  formatElapsedSeconds,
  getBestScore,
  lowerIsBetter,
  setBestScoreIfBetter,
} from "../lib/highScore";

const bestTime = (index: number) => getBestScore("zip", `p${index + 1}`);

/** A thumbnail of the board, showing where the numbers are. */
function MiniBoard({ puzzle }: { puzzle: ZipPuzzle }) {
  return (
    <span aria-hidden="true" className="grid w-full grid-cols-5">
      {Array.from({ length: ZIP_SIZE * ZIP_SIZE }, (_, cell) => {
        const number = puzzle.indexOf(cell) + 1;
        return (
          <span
            key={cell}
            className="flex aspect-square items-center justify-center border border-gray-300 dark:border-gray-700"
          >
            {number > 0 && (
              <span className="flex h-4/5 w-4/5 items-center justify-center rounded-full bg-gray-900 text-[0.6rem] font-black text-white dark:bg-white dark:text-gray-900">
                {number}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export default function Zip({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  // null while choosing a course.
  const [index, setIndex] = useState<number | null>(null);
  const [path, setPath] = useState<number[]>([]);
  // Several pointer moves can arrive before React re-renders.
  const pathRef = useRef<number[]>([]);
  const dragging = useRef(false);
  const startedAt = useRef(0);
  const [result, setResult] = useState<{
    time: number;
    best: number;
    isNewBest: boolean;
  } | null>(null);

  const puzzle = ZIP_PUZZLES[index ?? 0];
  const solved = isZipSolved(puzzle, path);

  function update(next: number[]) {
    pathRef.current = next;
    setPath(next);
  }

  function restart() {
    update([]);
    setResult(null);
  }

  function choose(next: number | null) {
    setIndex(next);
    restart();
  }

  /** Extends the route to `cell`, or rewinds it to `cell` if already on it. */
  function visit(cell: number) {
    const current = pathRef.current;
    if (isZipSolved(puzzle, current)) return;
    const at = current.indexOf(cell);
    if (at !== -1) update(current.slice(0, at + 1));
    else if (canExtend(puzzle, current, cell)) {
      // The clock starts when the route is first drawn, not on opening.
      if (current.length === 0) startedAt.current = performance.now();
      const next = [...current, cell];
      update(next);
      if (isZipSolved(puzzle, next)) {
        const time = performance.now() - startedAt.current;
        const record = setBestScoreIfBetter(
          "zip",
          `p${index! + 1}`,
          time,
          lowerIsBetter,
        );
        setResult({ time, ...record });
      }
    }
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

  if (index === null) {
    return (
      <div
        role="group"
        aria-label={t("game.selectPuzzle")}
        className="mx-auto grid max-w-md grid-cols-3 gap-4"
      >
        {ZIP_PUZZLES.map((course, i) => {
          const best = bestTime(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              aria-label={t("game.zip.course").replace("{n}", String(i + 1))}
              className="ink-card ink-lift flex flex-col items-center gap-2 p-2"
            >
              <span className="text-sm font-black">{i + 1}</span>
              <MiniBoard puzzle={course} />
              <span className="h-4 text-xs font-bold text-gray-700 dark:text-gray-300">
                {best !== null &&
                  t("game.bestTime").replace(
                    "{time}",
                    formatElapsedSeconds(best),
                  )}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const best = bestTime(index);

  return (
    <div className="max-w-xs mx-auto">
      <div className="mb-3 flex items-center justify-between gap-3">
        <button type="button" onClick={() => choose(null)} className="ink-btn">
          {t("game.zip.courses")}
        </button>
        <button type="button" onClick={restart} className="ink-btn">
          {t("game.reset")}
        </button>
      </div>

      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-black">
          {t("game.zip.course").replace("{n}", String(index + 1))}
        </h2>
        {best !== null && (
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
            {t("game.bestTime").replace("{time}", formatElapsedSeconds(best))}
          </span>
        )}
      </div>

      <div role="status" className="mb-3 min-h-12 text-center font-bold">
        {solved && result && (
          <>
            <p className="text-emerald-700 dark:text-emerald-400">
              {t("game.solved")}{" "}
              {t("game.zip.time").replace(
                "{time}",
                formatElapsedSeconds(result.time),
              )}
            </p>
            {result.isNewBest && (
              <p className="text-amber-700 dark:text-amber-400">
                {t("game.newBest")}
              </p>
            )}
          </>
        )}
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
