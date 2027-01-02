# Portfolio LID

A browser extension that replaces the translated strings on the portfolio site with their translation keys.

## Usage

```sh
pnpm install
pnpm --filter lid-extension build
```

1. Open `chrome://extensions` and turn on developer mode.
2. Choose "Load unpacked" and select `extension/.output/chrome-mv3`.
3. Toggle "LID を表示" in the extension popup.

It runs on `https://fkatsuhiro.github.io/portfolio` and `http://localhost/portfolio`.
Rebuild it after changing `src/i18n/locales/`.

## Limitations

- Keys that share the same text are all listed (`nav.about | meta.about.title`).
- Strings without a translation key are left as they are.
- A sentence split across several elements (for example one with a highlighted part) is not replaced.
