import { collectFolderFiles } from "./collect-files";
import { filterOpenableFiles, type OpenableCheck } from "./filter-openable";
import { sortFiles } from "./sort-files";
import type { PluginSettings, VaultFile, VaultFolder } from "./types";

export function prepareFolderFiles(
  folder: VaultFolder,
  settings: PluginSettings,
  isOpenable: OpenableCheck,
): VaultFile[] {
  const collected = collectFolderFiles(folder, settings.includeSubfolders);
  const openable = filterOpenableFiles(collected, isOpenable);
  return sortFiles(openable, settings.sortOrder);
}
