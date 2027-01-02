import { useState } from "react";
import { useTranslations, type Lang } from "../../i18n/ui";
import {
  createAmidakuji,
  tracePath,
  MAX_LINES,
  MIN_LINES,
  type Amidakuji as Ladder,
} from "../../lib/amidakuji";

const COLUMN = 80;
const ROW = 20;
export default function Amidakuji({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [names, setNames] = useState<string[]>(["", "", "", ""]);
  const [winners, setWinners] = useState(1);
  const [ladder, setLadder] = useState<Ladder | null>(null);
  const [revealed, setRevealed] = useState(false);
  // Whose path is highlighted after the reveal.
  const [selected, setSelected] = useState(0);

  const lines = names.length;
  const labels = names.map(
    (name, i) =>
      name.trim() || t("tools.defaultName").replace("{n}", String(i + 1)),
  );

  function clearLadder() {
    setLadder(null);
    setRevealed(false);
  }

  function changeLines(next: number) {
    setNames((prev) => Array.from({ length: next }, (_, i) => prev[i] ?? ""));
    setWinners((prev) => Math.min(prev, next - 1));
    clearLadder();
  }

  function pathPoints(start: number) {
    const path = tracePath(ladder!.rungs, start);
    const points = [`${x(start)},0`];
    ladder!.rungs.forEach((_row, r) => {
      points.push(`${x(path[r])},${(r + 1) * ROW}`);
      points.push(`${x(path[r + 1])},${(r + 1) * ROW}`);
    });
    points.push(`${x(path[path.length - 1])},${height}`);
    return points.join(" ");
  }

  function draw() {
    setLadder(createAmidakuji(lines, winners));
    setRevealed(false);
    setSelected(0);
  }

  const x = (line: number) => line * COLUMN + COLUMN / 2;
  const height = ladder ? (ladder.rungs.length + 1) * ROW : 0;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4 flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm font-bold">
          {t("tools.amida.lines")}
          <select
            value={lines}
            onChange={(e) => changeLines(Number(e.target.value))}
            className="ink-input px-3 py-1"
          >
            {Array.from(
              { length: MAX_LINES - MIN_LINES + 1 },
              (_, i) => i + MIN_LINES,
            ).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          {t("tools.amida.winners")}
          <select
            value={winners}
            onChange={(e) => {
              setWinners(Number(e.target.value));
              clearLadder();
            }}
            className="ink-input px-3 py-1"
          >
            {Array.from({ length: lines - 1 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {names.map((name, i) => (
          <input
            key={i}
            value={name}
            maxLength={12}
            aria-label={t("tools.nameAria").replace("{n}", String(i + 1))}
            placeholder={t("tools.defaultName").replace("{n}", String(i + 1))}
            onChange={(e) =>
              setNames((prev) =>
                prev.map((old, j) => (j === i ? e.target.value : old)),
              )
            }
            className="ink-input w-full px-3 py-1.5 text-sm"
          />
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <button type="button" onClick={draw} className="ink-btn">
          {t("tools.amida.create")}
        </button>
        <button
          type="button"
          onClick={() => setRevealed(true)}
          disabled={!ladder || revealed}
          className="ink-btn"
        >
          {t("tools.amida.reveal")}
        </button>
      </div>

      {ladder && (
        <div
          className="ink-card overflow-x-auto p-3"
          role="region"
          aria-label={t("tools.amida.heading")}
          tabIndex={0}
        >
          <div className="mx-auto" style={{ width: lines * COLUMN }}>
            <div className="flex">
              {labels.map((label, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={!revealed}
                  onClick={() => setSelected(i)}
                  aria-pressed={revealed && selected === i}
                  className={`truncate rounded-md px-1 text-sm font-bold ${
                    revealed && selected === i
                      ? "bg-amber-300 text-gray-900"
                      : ""
                  }`}
                  style={{ width: COLUMN }}
                >
                  {label}
                </button>
              ))}
            </div>
            <svg
              width={lines * COLUMN}
              height={height}
              aria-hidden="true"
              data-testid="amida-board"
              className="text-gray-900 dark:text-gray-200"
            >
              {names.map((_, i) => (
                <line
                  key={i}
                  x1={x(i)}
                  x2={x(i)}
                  y1={0}
                  y2={height}
                  stroke="currentColor"
                  strokeWidth={2}
                />
              ))}
              {/* Rungs stay hidden until the reveal so nobody can trace ahead. */}
              {revealed &&
                ladder.rungs.map((row, r) =>
                  row.map(
                    (rung, i) =>
                      rung && (
                        <line
                          key={`${r}-${i}`}
                          x1={x(i)}
                          x2={x(i + 1)}
                          y1={(r + 1) * ROW}
                          y2={(r + 1) * ROW}
                          stroke="currentColor"
                          strokeWidth={2}
                        />
                      ),
                  ),
                )}
              {revealed && (
                <polyline
                  data-testid="amida-path"
                  points={pathPoints(selected)}
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth={5}
                />
              )}
            </svg>
            <div className="flex">
              {ladder.results.map((win, i) => (
                <span
                  key={i}
                  className="text-center text-sm font-bold"
                  style={{ width: COLUMN }}
                >
                  {revealed
                    ? t(win ? "tools.amida.win" : "tools.amida.lose")
                    : "?"}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {ladder && revealed && (
        <p className="mt-4 text-center text-sm">{t("tools.amida.pathHint")}</p>
      )}

      <div role="status">
        {ladder && revealed && (
          <ul className="mt-6 space-y-1" data-testid="amida-results">
            {labels.map((label, i) => {
              const win = ladder.results[tracePath(ladder.rungs, i).at(-1)!];
              return (
                <li key={i} className={win ? "font-black" : ""}>
                  {label}: {t(win ? "tools.amida.win" : "tools.amida.lose")}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
