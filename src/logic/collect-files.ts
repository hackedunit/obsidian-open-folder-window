import type { VaultFile, VaultFolder, VaultNode } from "./types";

function isFile(node: VaultNode): node is VaultFile {
  return node.kind === "file";
}

function isFolder(node: VaultNode): node is VaultFolder {
  return node.kind === "folder";
}

/**
 * Collect files from a folder. By default only the top-level files are
 * returned. Nested folders are walked only when includeSubfolders is true.
 */
export function collectFolderFiles(
  folder: VaultFolder,
  includeSubfolders: boolean,
): VaultFile[] {
  const files: VaultFile[] = [];

  for (const child of folder.children) {
    if (isFile(child)) {
      files.push(child);
      continue;
    }
    if (includeSubfolders && isFolder(child)) {
      files.push(...collectFolderFiles(child, true));
    }
  }

  return files;
}
