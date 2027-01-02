import { defineContentScript } from "wxt/utils/define-content-script";
import { en } from "../../src/i18n/locales/en";
import { ja } from "../../src/i18n/locales/ja";
import { ko } from "../../src/i18n/locales/ko";
import { createReplacer } from "../lib/replacer";
import { createLookup, type Dictionary } from "../lib/reverseLookup";
import { lidEnabled } from "../lib/setting";

const dictionaries: Record<string, Dictionary> = { ja, en, ko };

export default defineContentScript({
  matches: [
    "https://fkatsuhiro.github.io/portfolio",
    "https://fkatsuhiro.github.io/portfolio/*",
    "http://localhost/portfolio",
    "http://localhost/portfolio/*",
  ],
  async main() {
    // Wait for the islands to load so React does not hydrate over our changes.
    if (document.readyState !== "complete") {
      await new Promise((resolve) =>
        window.addEventListener("load", resolve, { once: true }),
      );
    }

    const dictionary = dictionaries[document.documentElement.lang];
    if (!dictionary) return;
    const replacer = createReplacer(document.body, createLookup(dictionary));

    let active = false;
    const apply = (enabled: boolean) => {
      if (enabled === active) return;
      active = enabled;
      if (enabled) replacer.enable();
      else replacer.disable();
    };

    lidEnabled.watch(apply);
    apply(await lidEnabled.getValue());
  },
});
