import { Notice, Platform, type App, type TFolder } from "obsidian";
import { dockFolderBrowser } from "./adapters/popout-browser";
import { fileByPath, toVaultFolder } from "./adapters/vault-tree";
import { openFilesInPopoutWindow } from "./adapters/popout-tabs";
import { createOpenableCheck } from "./adapters/view-registry";
import { ConfirmOpenModal } from "./confirm-modal";
import { prepareFolderFiles } from "./logic/prepare-files";
import { shouldConfirmOpen } from "./logic/threshold";
import type { PluginSettings } from "./logic/types";

export async function openFolderInNewWindow(
  app: App,
  folder: TFolder,
  settings: PluginSettings,
): Promise<void> {
  if (Platform.isMobile) {
    return;
  }

  const files = prepareFolderFiles(
    toVaultFolder(folder),
    settings,
    createOpenableCheck(app),
  );

  if (files.length === 0) {
    new Notice("This folder has no files that Obsidian can open.");
    return;
  }

  if (shouldConfirmOpen(files.length, settings.confirmationThreshold)) {
    const confirmed = await new ConfirmOpenModal(app, {
      fileCount: files.length,
      folderName: folder.name.length > 0 ? folder.name : "This folder",
    }).prompt();
    if (!confirmed) {
      return;
    }
  }

  const resolved = [];
  for (const file of files) {
    const vaultFile = fileByPath(folder, file.path);
    if (vaultFile !== null) {
      resolved.push(vaultFile);
    }
  }

  if (resolved.length === 0) {
    new Notice("This folder has no files that Obsidian can open.");
    return;
  }

  try {
    const result = await openFilesInPopoutWindow(app, resolved);
    if (result.opened === 0) {
      new Notice("Could not open files in a new window.");
      return;
    }
    if (result.failed.length > 0) {
      new Notice(
        `Opened ${result.opened} files. ${result.failed.length} could not be opened.`,
      );
    }
    if (settings.showFolderBrowser && result.leaf !== null) {
      try {
        await dockFolderBrowser(app, result.leaf, folder.path);
        await app.workspace.revealLeaf(result.leaf);
      } catch {
        new Notice("Opened the files, but the folder browser could not be shown.");
      }
    }
  } catch {
    new Notice("Could not open a new window.");
  }
}
