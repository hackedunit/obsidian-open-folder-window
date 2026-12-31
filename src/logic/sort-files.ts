import type { SortOrder, VaultFile } from "./types";

const nameCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

export function compareFileNames(left: string, right: string): number {
  return nameCollator.compare(left, right);
}

function compareByNameAsc(left: VaultFile, right: VaultFile): number {
  const byName = compareFileNames(left.name, right.name);
  if (byName !== 0) {
    return byName;
  }
  return compareFileNames(left.path, right.path);
}

/**
 * Sort a copy of the file list. Name sorts are natural and case-insensitive.
 * Modified newest first falls back to name when timestamps match.
 */
export function sortFiles(files: readonly VaultFile[], order: SortOrder): VaultFile[] {
  const copy = [...files];

  copy.sort((left, right) => {
    if (order === "name-desc") {
      return compareByNameAsc(right, left);
    }
    if (order === "modified-desc") {
      if (right.mtime !== left.mtime) {
        return right.mtime - left.mtime;
      }
      return compareByNameAsc(left, right);
    }
    return compareByNameAsc(left, right);
  });

  return copy;
}
