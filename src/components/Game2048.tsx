import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  type LucideIcon,
} from "lucide-react";
import { useTranslations, type Lang, type UIKey } from "../i18n/ui";
import {
  addTile,
  canMove,
  move,
  newGame,
  type Direction,
} from "../lib/game2048";
import {
  getBestScore,
  higherIsBetter,
  setBestScoreIfBetter,
} from "../lib/highScore";

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const BUTTONS: [Direction, LucideIcon, UIKey][] = [
  ["left", ArrowLeft, "game.2048.left"],
  ["up", ArrowUp, "game.2048.up"],
  ["down", ArrowDown, "game.2048.down"],
  ["right", ArrowRight, "game.2048.right"],
];

const TILE_COLORS: Record<number, string> = {
  0: "bg-gray-100 dark:bg-gray-800",
  2: "bg-amber-50 text-gray-900",
  4: "bg-amber-100 text-gray-900",
  8: "bg-amber-200 text-gray-900",
  16: "bg-amber-300 text-gray-900",
  32: "bg-orange-300 text-gray-900",
  64: "bg-orange-400 text-gray-900",
  128: "bg-red-300 text-gray-900",
  256: "bg-red-400 text-gray-900",
  512: "bg-pink-400 text-gray-900",
  1024: "bg-purple-300 text-gray-900",
  2048: "bg-emerald-400 text-gray-900",
};

export default function Game2048({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  // The hub only mounts games after a click, so this never runs during SSR.
  const [game, setGame] = useState(() => ({ tiles: newGame(), score: 0 }));
  const [best, setBest] = useState(() => getBestScore("2048", "medium"));
  const swipeStart = useRef<[number, number] | null>(null);

  const over = !canMove(game.tiles);
  // The stored best lags a render behind the score that beats it.
  const shownBest = Math.max(best ?? 0, game.score);
  const reached = game.tiles.some((value) => value >= 2048);

  function step(direction: Direction) {
    setGame((current) => {
      const result = move(current.tiles, direction);
      if (!result.moved) return current;
      return {
        tiles: addTile(result.tiles),
        score: current.score + result.gained,
      };
    });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const direction = KEYS[e.key];
      if (!direction) return;
      // Arrow keys would otherwise scroll the page while playing.
      e.preventDefault();
      step(direction);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (game.score > 0) {
      setBest(
        setBestScoreIfBetter("2048", "medium", game.score, higherIsBetter).best,
      );
    }
  }, [game.score]);

  function onPointerUp(e: PointerEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start[0];
    const dy = e.clientY - start[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    if (Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? "right" : "left");
    else step(dy > 0 ? "down" : "up");
  }

  return (
    <div className="max-w-sm mx-auto">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-bold">
          {t("game.2048.score")}: <span data-testid="score">{game.score}</span>
          {shownBest > 0 && (
            <span className="ml-3">
              {t("game.2048.best")}: {shownBest}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={() => setGame({ tiles: newGame(), score: 0 })}
          className="ink-btn"
        >
          {t("game.2048.new")}
        </button>
      </div>

      <p role="status" className="mb-3 h-6 text-center font-bold">
        {over ? t("game.2048.over") : reached ? t("game.solved") : ""}
      </p>

      <div
        role="group"
        aria-label={t("game.2048.heading")}
        onPointerDown={(e) => {
          swipeStart.current = [e.clientX, e.clientY];
        }}
        onPointerUp={onPointerUp}
        className="ink-card grid touch-none select-none grid-cols-4 gap-2 p-2"
      >
        {game.tiles.map((value, i) => (
          <div
            key={i}
            data-testid="tile"
            className={`flex aspect-square items-center justify-center rounded-lg text-2xl font-black ${
              TILE_COLORS[value] ?? "bg-gray-900 text-white"
            }`}
          >
            {value || ""}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-3">
        {BUTTONS.map(([direction, Icon, label]) => (
          <button
            key={direction}
            type="button"
            onClick={() => step(direction)}
            aria-label={t(label)}
            className="ink-btn !px-4 !py-3"
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
