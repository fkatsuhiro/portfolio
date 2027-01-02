import { lidEnabled } from "../../lib/setting";

const toggle = document.querySelector<HTMLInputElement>("#toggle")!;

toggle.addEventListener("change", () => lidEnabled.setValue(toggle.checked));
void lidEnabled.getValue().then((enabled) => {
  toggle.checked = enabled;
});
