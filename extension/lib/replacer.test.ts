// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { createReplacer } from "./replacer";
import { createLookup } from "./reverseLookup";

const lookup = createLookup({ "nav.about": "About", "chat.send": "Send" });
const tick = () => new Promise((resolve) => setTimeout(resolve));

describe("createReplacer", () => {
  beforeEach(() => {
    document.body.innerHTML = `<a title="About"> About </a><button aria-label="Send">x</button><script>About</script>`;
  });

  it("replaces text and attributes, then restores them", () => {
    const before = document.body.innerHTML;
    const replacer = createReplacer(document.body, lookup);

    replacer.enable();
    expect(document.querySelector("a")!.textContent).toBe(" nav.about ");
    expect(document.querySelector("a")!.title).toBe("nav.about");
    expect(document.querySelector("button")!.getAttribute("aria-label")).toBe(
      "chat.send",
    );
    expect(document.querySelector("script")!.textContent).toBe("About");

    replacer.disable();
    expect(document.body.innerHTML).toBe(before);
  });

  it("handles content added or changed later", async () => {
    const replacer = createReplacer(document.body, lookup);
    replacer.enable();

    const added = document.createElement("p");
    added.textContent = "Send";
    document.body.append(added);
    document.querySelector("button")!.firstChild!.textContent = "About";
    await tick();

    expect(added.textContent).toBe("chat.send");
    expect(document.querySelector("button")!.textContent).toBe("nav.about");

    replacer.disable();
    expect(added.textContent).toBe("Send");
  });
});
