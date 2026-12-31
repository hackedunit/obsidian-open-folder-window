import type { VaultFile } from "./types";

export type OpenableCheck = (file: VaultFile) => boolean;

/** Keep only files Obsidian can open. */
export function filterOpenableFiles(
  files: readonly VaultFile[],
  isOpenable: OpenableCheck,
): VaultFile[] {
  return files.filter((file) => isOpenable(file));
}
