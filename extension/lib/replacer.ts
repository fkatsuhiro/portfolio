const ATTRIBUTES = ["aria-label", "placeholder", "title", "alt"];
const SKIPPED = "script, style, noscript, textarea, [contenteditable]";

type Change = { original: string; replaced: string };

// Swaps translated strings under `root` for their keys, and can undo it.
export function createReplacer(
  root: HTMLElement,
  lookup: (text: string) => string[],
) {
  const texts = new Map<Text, Change>();
  const attributes = new Map<Element, Map<string, Change>>();

  const translate = (value: string) => {
    const keys = lookup(value);
    if (keys.length === 0) return null;
    // Keep the surrounding whitespace so inline layout does not collapse.
    const [, before = "", after = ""] =
      /^(\s*)[\s\S]*?(\s*)$/.exec(value) ?? [];
    return `${before}${keys.join(" | ")}${after}`;
  };

  const replaceText = (node: Text) => {
    if (node.parentElement?.closest(SKIPPED)) return;
    if (texts.get(node)?.replaced === node.data) return;
    const replaced = translate(node.data);
    if (replaced === null) {
      texts.delete(node);
      return;
    }
    texts.set(node, { original: node.data, replaced });
    node.data = replaced;
  };

  const replaceAttribute = (element: Element, name: string) => {
    const value = element.getAttribute(name);
    const changes = attributes.get(element) ?? new Map<string, Change>();
    if (value === null || changes.get(name)?.replaced === value) return;
    const replaced = translate(value);
    if (replaced === null) {
      changes.delete(name);
      return;
    }
    changes.set(name, { original: value, replaced });
    attributes.set(element, changes);
    element.setAttribute(name, replaced);
  };

  const replaceTree = (node: Node) => {
    if (node instanceof Text) return replaceText(node);
    if (!(node instanceof Element)) return;
    for (const name of ATTRIBUTES) replaceAttribute(node, name);
    for (const child of node.childNodes) replaceTree(child);
  };

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "childList") {
        record.addedNodes.forEach(replaceTree);
      } else if (record.type === "characterData") {
        replaceText(record.target as Text);
      } else {
        replaceAttribute(record.target as Element, record.attributeName!);
      }
    }
  });

  return {
    enable() {
      replaceTree(root);
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: ATTRIBUTES,
      });
    },
    disable() {
      observer.disconnect();
      // Leave alone anything the page has rewritten since we replaced it.
      for (const [node, change] of texts) {
        if (node.data === change.replaced) node.data = change.original;
      }
      for (const [element, changes] of attributes) {
        for (const [name, change] of changes) {
          if (element.getAttribute(name) === change.replaced) {
            element.setAttribute(name, change.original);
          }
        }
      }
      texts.clear();
      attributes.clear();
    },
  };
}
