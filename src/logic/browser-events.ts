export type BrowserVaultEvent =
  | { type: "create"; path: string }
  | { type: "delete"; path: string }
  | { type: "rename"; path: string; oldPath: string };

export interface BrowserRootUpdate {
  rootPath: string | null;
  refresh: boolean;
}

export function pathIsInside(rootPath: string, path: string): boolean {
  if (rootPath.length === 0) {
    return true;
  }
  return path === rootPath || path.startsWith(`${rootPath}/`);
}

function rewriteRoot(rootPath: string, oldPath: string, newPath: string): string {
  if (rootPath === oldPath) {
    return newPath;
  }
  if (rootPath.startsWith(`${oldPath}/`)) {
    return `${newPath}${rootPath.slice(oldPath.length)}`;
  }
  return rootPath;
}

/**
 * Decide how a vault event changes the browser root.
 * A renamed root, or a renamed parent of the root, is followed.
 * A deleted root, or a deleted parent of the root, clears the root.
 */
export function applyBrowserEvent(
  rootPath: string | null,
  event: BrowserVaultEvent,
): BrowserRootUpdate {
  if (rootPath === null) {
    return { rootPath: null, refresh: false };
  }

  if (event.type === "rename") {
    if (event.oldPath === rootPath || rootPath.startsWith(`${event.oldPath}/`)) {
      return {
        rootPath: rewriteRoot(rootPath, event.oldPath, event.path),
        refresh: true,
      };
    }
    const touches =
      pathIsInside(rootPath, event.oldPath) || pathIsInside(rootPath, event.path);
    return { rootPath, refresh: touches };
  }

  if (event.type === "delete") {
    if (event.path === rootPath || rootPath.startsWith(`${event.path}/`)) {
      return { rootPath: null, refresh: true };
    }
    return { rootPath, refresh: pathIsInside(rootPath, event.path) };
  }

  return { rootPath, refresh: pathIsInside(rootPath, event.path) };
}
