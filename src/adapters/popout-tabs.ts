import {
  WorkspaceTabs,
  type App,
  type TFile,
  type WorkspaceLeaf,
  type WorkspaceSplit,
} from "obsidian";

export interface PopoutOpenResult {
  opened: number;
  failed: string[];
  leaf: WorkspaceLeaf | null;
}

function tabGroupOf(leaf: WorkspaceLeaf): WorkspaceTabs {
  if (!(leaf.parent instanceof WorkspaceTabs)) {
    throw new Error("The popout leaf is not inside a tab group.");
  }
  return leaf.parent;
}

function createTabInGroup(app: App, tabs: WorkspaceTabs, index: number): WorkspaceLeaf {
  // The public types name WorkspaceSplit, but a desktop leaf parent is a tab group.
  return app.workspace.createLeafInParent(tabs as unknown as WorkspaceSplit, index);
}

/**
 * Open one native popout window, then put every file in that window as a tab.
 * Extra leaves are created on the popout tab group so they cannot land in the
 * main window.
 */
export async function openFilesInPopoutWindow(
  app: App,
  files: readonly TFile[],
): Promise<PopoutOpenResult> {
  if (files.length === 0) {
    return { opened: 0, failed: [], leaf: null };
  }

  const firstLeaf = app.workspace.openPopoutLeaf();
  const tabs = tabGroupOf(firstLeaf);
  const failed: string[] = [];
  let opened = 0;

  const firstFile = files[0];
  if (firstFile === undefined) {
    return { opened: 0, failed: [], leaf: firstLeaf };
  }

  try {
    await firstLeaf.openFile(firstFile, { active: true });
    opened += 1;
  } catch {
    failed.push(firstFile.path);
  }

  for (let index = 1; index < files.length; index += 1) {
    const file = files[index];
    if (file === undefined) {
      continue;
    }
    const leaf = createTabInGroup(app, tabs, index);
    try {
      await leaf.openFile(file, { active: false });
      opened += 1;
    } catch {
      failed.push(file.path);
      leaf.detach();
    }
  }

  await app.workspace.revealLeaf(firstLeaf);
  return { opened, failed, leaf: firstLeaf };
}
