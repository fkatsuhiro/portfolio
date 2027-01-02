import { useState } from "react";
import { useTranslations, type Lang } from "../../i18n/ui";
import { COLOR_SAMPLES, hexToRgb } from "../../lib/colors";

export default function ColorChecker({ lang = "ja" }: { lang?: Lang }) {
  const t = useTranslations(lang);
  const [color, setColor] = useState<string | null>(null);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Sticky so the values stay visible while exploring the lower rows. */}
      <div
        role="status"
        className="ink-card sticky top-20 z-10 mb-6 flex min-h-[5.5rem] items-center gap-4 p-4"
      >
        {color ? (
          <>
            <span
              aria-hidden="true"
              className="h-12 w-12 shrink-0 rounded-lg border-2 border-gray-900 dark:border-gray-200"
              style={{ backgroundColor: color }}
            />
            <span className="font-mono font-bold">
              <span className="block">{color}</span>
              <span className="block">rgb({hexToRgb(color).join(", ")})</span>
            </span>
          </>
        ) : (
          <span className="text-sm font-bold">{t("tools.color.hint")}</span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {COLOR_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            aria-label={sample}
            // Focus and click cover keyboard and touch, which have no hover.
            onMouseEnter={() => setColor(sample)}
            onFocus={() => setColor(sample)}
            onClick={() => setColor(sample)}
            className="h-14 rounded-lg border-2 border-gray-900 transition-transform hover:scale-110 motion-reduce:transition-none dark:border-gray-200"
            style={{ backgroundColor: sample }}
          />
        ))}
      </div>
    </div>
  );
}
