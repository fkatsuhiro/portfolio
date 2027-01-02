export type Dictionary = Record<string, string>;

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PLACEHOLDER = /\{\w+\}/;

// Builds a function that maps a rendered string back to its translation key(s).
export function createLookup(dictionary: Dictionary) {
  const exact = new Map<string, string[]>();
  const patterns: { key: string; regExp: RegExp; weight: number }[] = [];

  for (const [key, value] of Object.entries(dictionary)) {
    const text = normalize(value);
    if (!PLACEHOLDER.test(text)) {
      exact.set(text, [...(exact.get(text) ?? []), key]);
      continue;
    }
    const literals = text.split(PLACEHOLDER);
    // A value made only of placeholders would match everything.
    if (literals.join("").trim() === "") continue;
    patterns.push({
      key,
      regExp: new RegExp(`^${literals.map(escapeRegExp).join("(.+?)")}$`),
      weight: literals.join("").length,
    });
  }

  return function lookup(rendered: string): string[] {
    const text = normalize(rendered);
    if (!text) return [];
    const keys = exact.get(text);
    if (keys) return keys;

    // The pattern with the most fixed text is the most specific one.
    const matches = patterns.filter((p) => p.regExp.test(text));
    const best = Math.max(...matches.map((p) => p.weight));
    return matches.filter((p) => p.weight === best).map((p) => p.key);
  };
}
