import { useState } from "react";
import { useTranslations, type Lang, type UIKey } from "../i18n/ui";
import Amidakuji from "./tools/Amidakuji";
import TeamSplitter from "./tools/TeamSplitter";
import CharCounter from "./tools/CharCounter";
import ColorChecker from "./tools/ColorChecker";

const TOOLS = [
  { id: "amida", Component: Amidakuji },
  { id: "team", Component: TeamSplitter },
  { id: "counter", Component: CharCounter },
  { id: "color", Component: ColorChecker },
] as const;

type ToolId = (typeof TOOLS)[number]["id"];

export default function ToolsHub({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [active, setActive] = useState<ToolId | null>(null);
  const activeTool = TOOLS.find((tool) => tool.id === active);

  if (!activeTool) {
    return (
      <div className="max-w-3xl mx-auto text-center">
        <p className="ink-eyebrow mb-4">Handy tools</p>
        <h1 className="ink-title mb-3">{t("tools.heading")}</h1>
        <p className="ink-lead mb-10">{t("tools.subheading")}</p>
        <div
          role="group"
          aria-label={t("tools.heading")}
          className="grid gap-8 sm:grid-cols-2"
        >
          {TOOLS.map(({ id }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              aria-label={t(`tools.${id}.heading` as UIKey)}
              className="ink-card ink-lift flex flex-col items-center gap-3 p-6 text-center"
            >
              <span className="text-xl font-black text-gray-900 dark:text-white">
                {t(`tools.${id}.heading` as UIKey)}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t(`tools.${id}.desc` as UIKey)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-2xl mx-auto mb-6">
        <button
          type="button"
          onClick={() => setActive(null)}
          className="ink-btn"
        >
          ← {t("tools.back")}
        </button>
      </div>
      <div className="mb-8 text-center">
        <h1 className="ink-title mb-3">
          {t(`tools.${activeTool.id}.heading` as UIKey)}
        </h1>
        <p className="ink-lead">{t(`tools.${activeTool.id}.desc` as UIKey)}</p>
      </div>
      <activeTool.Component lang={lang} />
    </div>
  );
}
