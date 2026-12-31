import { TFile, TFolder, type TAbstractFile } from "obsidian";
import type { VaultFile, VaultFolder, VaultNode } from "../logic/types";

export function toVaultFile(file: TFile): VaultFile {
  return {
    kind: "file",
    name: file.name,
    path: file.path,
    extension: file.extension,
    mtime: file.stat.mtime,
  };
}

function toVaultNode(node: TAbstractFile): VaultNode | null {
  if (node instanceof TFile) {
    return toVaultFile(node);
  }
  if (node instanceof TFolder) {
    return toVaultFolder(node);
  }
  return null;
}

export function toVaultFolder(folder: TFolder): VaultFolder {
  const children: VaultNode[] = [];
  for (const child of folder.children) {
    const converted = toVaultNode(child);
    if (converted !== null) {
      children.push(converted);
    }
  }
  return {
    kind: "folder",
    name: folder.name,
    path: folder.path,
    children,
  };
}

export function fileByPath(folder: TFolder, path: string): TFile | null {
  for (const child of folder.children) {
    if (child instanceof TFile && child.path === path) {
      return child;
    }
    if (child instanceof TFolder) {
      const nested = fileByPath(child, path);
      if (nested !== null) {
        return nested;
      }
    }
  }
  return null;
}
