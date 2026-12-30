import { useMemo, useState } from "react";
import { useTranslations, type Lang } from "../i18n/ui";
import {
  formatElapsedSeconds,
  getBestScore,
  lowerIsBetter,
  setBestScoreIfBetter,
} from "../lib/highScore";
import {
  cloneGrid,
  getConflicts,
  getPuzzle,
  isSolved,
  SUDOKU_PUZZLES,
  type SudokuDifficulty,
  type SudokuGrid,
} from "../lib/sudoku";

interface SudokuProps {
  lang?: Lang;
}

const DIFFICULTY_KEYS: Record<
  SudokuDifficulty,
  "game.difficulty.easy" | "game.difficulty.medium" | "game.difficulty.hard"
> = {
  easy: "game.difficulty.easy",
  medium: "game.difficulty.medium",
  hard: "game.difficulty.hard",
};

function boardFromPuzzle(id: SudokuDifficulty): SudokuGrid {
  return cloneGrid(getPuzzle(id).clues);
}

export default function Sudoku({ lang = "ja" }: SudokuProps) {
  const t = useTranslations(lang);
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>("easy");
  const [board, setBoard] = useState<SudokuGrid>(() => boardFromPuzzle("easy"));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [bestMs, setBestMs] = useState<number | null>(() =>
    getBestScore("sudoku", "easy"),
  );
  const [finishedMs, setFinishedMs] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const fixedMask = useMemo(() => {
    const clues = getPuzzle(difficulty).clues;
    return clues.map((row) => row.map((cell) => cell !== 0));
  }, [difficulty]);

  const conflicts = useMemo(() => getConflicts(board), [board]);
  const solved = useMemo(() => isSolved(board), [board]);

  function selectPuzzle(id: SudokuDifficulty) {
    setDifficulty(id);
    setBoard(boardFromPuzzle(id));
    setSelected(null);
    setStartedAt(Date.now());
    setBestMs(getBestScore("sudoku", id));
    setFinishedMs(null);
    setIsNewBest(false);
  }

  function resetBoard() {
    setBoard(boardFromPuzzle(difficulty));
    setSelected(null);
    setStartedAt(Date.now());
    setFinishedMs(null);
    setIsNewBest(false);
  }

  function placeNumber(value: number) {
    if (!selected) return;
    const [row, col] = selected;
    if (fixedMask[row][col]) return;
    const next = cloneGrid(board);
    next[row][col] = value;
    setBoard(next);

    if (finishedMs === null && isSolved(next)) {
      const elapsed = Date.now() - startedAt;
      const result = setBestScoreIfBetter(
        "sudoku",
        difficulty,
        elapsed,
        lowerIsBetter,
      );
      setFinishedMs(elapsed);
      setBestMs(result.best);
      setIsNewBest(result.isNewBest);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t("game.selectPuzzle")}
          className="flex gap-2"
        >
          {SUDOKU_PUZZLES.map((puzzle) => (
            <button
              key={puzzle.id}
              type="button"
              onClick={() => selectPuzzle(puzzle.id)}
              aria-pressed={difficulty === puzzle.id}
              className={`ink-btn ${difficulty === puzzle.id ? "ink-btn-active" : ""}`}
            >
              {t(DIFFICULTY_KEYS[puzzle.id])}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {bestMs !== null && (
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {t("game.bestTime").replace(
                "{time}",
                formatElapsedSeconds(bestMs),
              )}
            </span>
          )}
          <button type="button" onClick={resetBoard} className="ink-btn">
            {t("game.reset")}
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label={t("game.heading")}
        className="grid grid-cols-9 gap-0 w-fit mx-auto border-2 border-gray-900 dark:border-gray-200 rounded-md overflow-hidden shadow-[6px_6px_0_0_#111827] dark:shadow-[6px_6px_0_0_#fcd34d]"
      >
        {board.map((row, r) =>
          row.map((value, c) => {
            const isFixed = fixedMask[r][c];
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            const hasConflict = conflicts[r][c];
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                disabled={isFixed}
                onClick={() => setSelected([r, c])}
                aria-label={t("game.cellAria")
                  .replace("{row}", String(r + 1))
                  .replace("{col}", String(c + 1))}
                aria-pressed={isSelected}
                className={[
                  "w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-base sm:text-lg font-mono border border-gray-200 dark:border-gray-700",
                  c % 3 === 0
                    ? "border-l-2 border-l-gray-800 dark:border-l-gray-200"
                    : "",
                  c === 8
                    ? "border-r-2 border-r-gray-800 dark:border-r-gray-200"
                    : "",
                  r % 3 === 0
                    ? "border-t-2 border-t-gray-800 dark:border-t-gray-200"
                    : "",
                  r === 8
                    ? "border-b-2 border-b-gray-800 dark:border-b-gray-200"
                    : "",
                  isFixed
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-bold cursor-default"
                    : "bg-white dark:bg-gray-900 text-blue-700 dark:text-amber-300 cursor-pointer",
                  isSelected
                    ? "!bg-amber-200 dark:!bg-amber-900/60 outline outline-2 outline-gray-900 dark:outline-amber-300 -outline-offset-2 z-10 relative"
                    : "",
                  hasConflict
                    ? "!text-red-600 dark:!text-red-400 !bg-red-50 dark:!bg-red-950/40"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {value !== 0 ? value : ""}
              </button>
            );
          }),
        )}
      </div>

      <div
        role="group"
        aria-label={t("game.subheading")}
        className="mt-6 flex flex-wrap justify-center gap-2"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => placeNumber(n)}
            disabled={!selected || fixedMask[selected[0]][selected[1]]}
            aria-label={t("game.numberCardAria").replace("{n}", String(n))}
            className="ink-surface !rounded-lg w-10 h-12 sm:w-11 sm:h-14 text-lg font-black text-gray-900 dark:text-gray-100 enabled:hover:!bg-amber-300 enabled:hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => placeNumber(0)}
          disabled={!selected || fixedMask[selected[0]][selected[1]]}
          aria-label={t("game.eraseAria")}
          className="ink-surface !rounded-lg w-14 h-12 sm:h-14 text-xs font-bold text-gray-900 dark:text-gray-100 enabled:hover:!bg-amber-300 enabled:hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {t("game.erase")}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-6 text-center text-lg font-bold text-emerald-700 dark:text-emerald-400 h-7"
      >
        {solved ? t("game.solved") : ""}
      </p>
      {solved && isNewBest && (
        <p className="mt-1 text-center text-base font-bold text-amber-700 dark:text-amber-400">
          {t("game.newBest")}
        </p>
      )}
    </div>
  );
}
