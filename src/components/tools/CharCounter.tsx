import { useState } from "react";
import { useTranslations, type Lang } from "../../i18n/ui";

// Layout only for now: the counting logic is intentionally not implemented.
export default function CharCounter({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [text, setText] = useState("");
  // TODO: derive this from `text`.
  const count: number | null = null;

  return (
    <div className="max-w-2xl mx-auto">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        aria-label={t("tools.counter.input")}
        placeholder={t("tools.counter.input")}
        className="ink-input w-full p-4"
      />
      <p className="mt-4 text-right text-lg font-bold">
        {t("tools.counter.count")}:{" "}
        <output data-testid="char-count">{count ?? "—"}</output>
      </p>
    </div>
  );
}
