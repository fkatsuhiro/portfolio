import { useState } from "react";
import { useTranslations, type Lang } from "../i18n/ui";
import {
  drop,
  emptyBoard,
  findWin,
  COLS,
  type Player,
} from "../lib/connectFour";

const DISC: Record<Player, string> = {
  1: "bg-red-500",
  2: "bg-amber-300",
};

export default function ConnectFour({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [board, setBoard] = useState(emptyBoard);
  const [player, setPlayer] = useState<Player>(1);

  const win = findWin(board);
  const draw = !win && board.every(Boolean);
  const name = (p: Player) =>
    t(p === 1 ? "game.connect.red" : "game.connect.yellow");
  // After a win the turn is not passed on, so `player` is the winner.
  const status = win
    ? t("game.connect.wins").replace("{player}", name(player))
    : draw
      ? t("game.connect.draw")
      : t("game.connect.turn").replace("{player}", name(player));

  function play(col: number) {
    const next = drop(board, col, player);
    if (!next || win) return;
    setBoard(next);
    if (!findWin(next)) setPlayer(player === 1 ? 2 : 1);
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p role="status" className="flex items-center gap-2 font-bold">
          <span
            aria-hidden="true"
            className={`h-5 w-5 rounded-full border-2 border-gray-900 ${DISC[player]}`}
          />
          {status}
        </p>
        <button
          type="button"
          onClick={() => {
            setBoard(emptyBoard());
            setPlayer(1);
          }}
          className="ink-btn"
        >
          {t("game.reset")}
        </button>
      </div>

      {/* Each column is one button, so any cell in it drops a disc there. */}
      <div className="ink-card !bg-blue-600 grid grid-cols-7 gap-1 p-2">
        {Array.from({ length: COLS }, (_, col) => (
          <button
            key={col}
            type="button"
            onClick={() => play(col)}
            disabled={!!win || board[col] !== 0}
            aria-label={t("game.connect.columnAria").replace(
              "{col}",
              String(col + 1),
            )}
            className="flex flex-col gap-1 rounded-lg p-0.5 enabled:hover:bg-blue-400"
          >
            {board.map((cell, index) =>
              index % COLS === col ? (
                <span
                  key={index}
                  data-disc={cell}
                  className={`aspect-square w-full rounded-full border-2 border-gray-900 ${
                    cell ? DISC[cell] : "bg-white dark:bg-gray-900"
                  } ${win?.includes(index) ? "ring-4 ring-white" : ""}`}
                />
              ) : null,
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
