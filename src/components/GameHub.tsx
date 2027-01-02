import { useState } from "react";
import { useTranslations, type Lang, type UIKey } from "../i18n/ui";
import Sudoku from "./Sudoku";
import Shikaku from "./Shikaku";
import TypingGame from "./TypingGame";
import ConnectFour from "./ConnectFour";
import Zip from "./Zip";
import Game2048 from "./Game2048";

interface GameHubProps {
  lang?: Lang;
}

type GameId = "sudoku" | "shikaku" | "typing" | "connect" | "zip" | "2048";

interface GameOption {
  id: GameId;
  headingKey: UIKey;
  subheadingKey: UIKey;
  descKey: UIKey;
}

const GAMES: GameOption[] = [
  {
    id: "sudoku",
    headingKey: "game.heading",
    subheadingKey: "game.subheading",
    descKey: "game.hub.sudokuDesc",
  },
  {
    id: "shikaku",
    headingKey: "game.shikaku.heading",
    subheadingKey: "game.shikaku.subheading",
    descKey: "game.hub.shikakuDesc",
  },
  {
    id: "typing",
    headingKey: "game.typing.heading",
    subheadingKey: "game.typing.subheading",
    descKey: "game.hub.typingDesc",
  },
  {
    id: "connect",
    headingKey: "game.connect.heading",
    subheadingKey: "game.connect.subheading",
    descKey: "game.hub.connectDesc",
  },
  {
    id: "zip",
    headingKey: "game.zip.heading",
    subheadingKey: "game.zip.subheading",
    descKey: "game.hub.zipDesc",
  },
  {
    id: "2048",
    headingKey: "game.2048.heading",
    subheadingKey: "game.2048.subheading",
    descKey: "game.hub.2048Desc",
  },
];

export default function GameHub({ lang = "ja" }: GameHubProps) {
  const t = useTranslations(lang);
  const [active, setActive] = useState<GameId | null>(null);

  if (!active) {
    return (
      <div className="max-w-3xl mx-auto text-center">
        <p className="ink-eyebrow mb-4">Take a break</p>
        <h1 className="ink-title mb-3">{t("game.hub.heading")}</h1>
        <p className="ink-lead mb-10">{t("game.hub.subheading")}</p>
        <div
          role="group"
          aria-label={t("game.hub.heading")}
          className="grid gap-8 sm:grid-cols-3"
        >
          {GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => setActive(game.id)}
              aria-label={t(game.headingKey)}
              className="ink-card ink-lift flex flex-col items-center gap-3 p-6 text-center"
            >
              <span className="text-xl font-black text-gray-900 dark:text-white">
                {t(game.headingKey)}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t(game.descKey)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const activeGame = GAMES.find((g) => g.id === active)!;

  return (
    <div>
      <div className="max-w-2xl mx-auto mb-6">
        <button
          type="button"
          onClick={() => setActive(null)}
          className="ink-btn"
        >
          ← {t("game.hub.back")}
        </button>
      </div>

      <div className="mb-8 text-center">
        <h1 className="ink-title mb-3">{t(activeGame.headingKey)}</h1>
        <p className="ink-lead">{t(activeGame.subheadingKey)}</p>
      </div>

      {active === "sudoku" && <Sudoku lang={lang} />}
      {active === "shikaku" && <Shikaku lang={lang} />}
      {active === "typing" && <TypingGame lang={lang} />}
      {active === "connect" && <ConnectFour lang={lang} />}
      {active === "zip" && <Zip lang={lang} />}
      {active === "2048" && <Game2048 lang={lang} />}
    </div>
  );
}
