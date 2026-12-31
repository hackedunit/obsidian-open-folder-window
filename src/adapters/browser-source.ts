import { TFolder, type App } from "obsidian";
import { toVaultFolder } from "./vault-tree";
import type { BrowserTreeSource } from "../logic/browser-source";
import type { VaultFolder } from "../logic/types";

export function createBrowserTreeSource(app: App): BrowserTreeSource {
  return {
    getFolder(path: string): VaultFolder | null {
      const node =
        path.length === 0 ? app.vault.getRoot() : app.vault.getAbstractFileByPath(path);
      if (!(node instanceof TFolder)) {
        return null;
      }
      return toVaultFolder(node);
    },
  };
}
