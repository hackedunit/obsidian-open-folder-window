import type { VaultFolder } from "./types";

export interface BrowserTreeSource {
  getFolder(path: string): VaultFolder | null;
}

export function readBrowserTree(
  source: BrowserTreeSource,
  rootPath: string,
): VaultFolder | null {
  return source.getFolder(rootPath);
}
