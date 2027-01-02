import { storage } from "wxt/utils/storage";

export const lidEnabled = storage.defineItem<boolean>("local:lidEnabled", {
  fallback: false,
});
