import { sortFiles } from "./sort-files";
import type { SortOrder, VaultFile, VaultFolder, VaultNode } from "./types";

function isFolder(node: VaultNode): node is VaultFolder {
  return node.kind === "folder";
}

function isFile(node: VaultNode): node is VaultFile {
  return node.kind === "file";
}

function compareFolderNames(left: VaultFolder, right: VaultFolder): number {
  const byName = left.name.localeCompare(right.name, undefined, {
    numeric: true,
    sensitivity: "base",
  });
  if (byName !== 0) {
    return byName;
  }
  return left.path.localeCompare(right.path, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

/**
 * Build the folder browser tree. Folders come first, sorted by name.
 * Files follow, using the same sort order as the tabs.
 * The tree always includes the full subtree.
 */
export function buildBrowserTree(folder: VaultFolder, order: SortOrder): VaultFolder {
  const folders = folder.children
    .filter(isFolder)
    .map((child) => buildBrowserTree(child, order));
  folders.sort(compareFolderNames);

  const files = sortFiles(folder.children.filter(isFile), order);

  return {
    kind: "folder",
    name: folder.name,
    path: folder.path,
    children: [...folders, ...files],
  };
}

/** Nested folder paths under the browser root, used by collapse all. */
export function nestedFolderPaths(folder: VaultFolder): string[] {
  const paths: string[] = [];

  const walk = (node: VaultFolder): void => {
    for (const child of node.children) {
      if (isFolder(child)) {
        paths.push(child.path);
        walk(child);
      }
    }
  };

  walk(folder);
  return paths;
}

/** Visible rows for keyboard navigation, honoring collapsed folders. */
export function flattenVisibleTree(
  folder: VaultFolder,
  collapsed: ReadonlySet<string>,
): VaultNode[] {
  const rows: VaultNode[] = [];

  const walk = (node: VaultFolder): void => {
    for (const child of node.children) {
      rows.push(child);
      if (isFolder(child) && !collapsed.has(child.path)) {
        walk(child);
      }
    }
  };

  walk(folder);
  return rows;
}
