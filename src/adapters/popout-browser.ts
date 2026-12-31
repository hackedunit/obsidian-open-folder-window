import { WorkspaceTabs, type App, type TFile, type WorkspaceLeaf } from "obsidian";
import {
  FILE_TAB_GROUP_CLASS,
  PLAIN_TABS_BODY_CLASS,
  setClassEnabled,
  shouldNeutralizeTabHighlight,
} from "../logic/plain-tabs";
import { isDomInstance } from "../dom";

function filePathOf(leaf: WorkspaceLeaf): string | null {
  const view = leaf.view as { file?: { path?: string } | null };
  return view.file?.path ?? null;
}

function tabCount(app: App, tabs: WorkspaceTabs): number {
  let count = 0;
  app.workspace.iterateAllLeaves((leaf) => {
    if (leaf.parent === tabs) {
      count += 1;
    }
  });
  return count;
}

export const FOLDER_BROWSER_VIEW_TYPE = "open-folder-window-browser";
export const BROWSER_TAB_GROUP_CLASS = "open-folder-window-browser-tabs";

/** Default browser width, in the range of a native sidebar. */
export const FOLDER_BROWSER_WIDTH_PX = 260;

interface PixelSplit {
  setElSize?: (element: HTMLElement, size: number) => void;
}

interface DimensionedTabs {
  setDimension?: (dimension: number | null) => void;
}

function browserWidthPx(splitWidth: number): number {
  if (splitWidth <= 0) {
    return FOLDER_BROWSER_WIDTH_PX;
  }
  // Keep the browser near 260px, and never more than 40% of the window.
  const maxWidth = Math.floor(splitWidth * 0.4);
  return Math.max(180, Math.min(FOLDER_BROWSER_WIDTH_PX, maxWidth));
}

/**
 * Give the browser a sidebar width. Pixel sizing is preferred.
 * If that runtime method is missing, fall back to a flex percentage.
 */
export function sizeFolderBrowser(browserLeaf: WorkspaceLeaf): void {
  const tabs = browserLeaf.parent;
  const tabsEl = browserLeaf.view.containerEl.closest(".workspace-tabs");
  const splitEl = tabsEl?.parentElement ?? null;
  if (tabsEl === null || !isDomInstance(tabsEl, HTMLElement) || splitEl === null) {
    return;
  }

  const split = tabs.parent as unknown as PixelSplit;
  const splitWidth = splitEl.getBoundingClientRect().width;
  const width = browserWidthPx(splitWidth);

  if (typeof split.setElSize === "function") {
    split.setElSize(tabsEl, width);
    return;
  }

  const sizedTabs = tabs as unknown as DimensionedTabs;
  if (typeof sizedTabs.setDimension !== "function" || splitWidth <= width) {
    return;
  }
  const percent = Math.min(99, Math.max(1, (width / splitWidth) * 100));
  sizedTabs.setDimension(percent);
}

function createTabInGroup(app: App, tabs: WorkspaceTabs, index: number): WorkspaceLeaf {
  return app.workspace.createLeafInParent(tabs, index);
}

export function tabGroupElement(leaf: WorkspaceLeaf): HTMLElement | null {
  const tabsEl = leaf.view.containerEl.closest(".workspace-tabs");
  return tabsEl !== null && isDomInstance(tabsEl, HTMLElement) ? tabsEl : null;
}

export function isBrowserTabGroup(leaf: WorkspaceLeaf): boolean {
  return tabGroupElement(leaf)?.hasClass(BROWSER_TAB_GROUP_CLASS) === true;
}

export function markBrowserTabGroup(
  leaf: WorkspaceLeaf,
  folderPath: string | null,
): void {
  const tabsEl = tabGroupElement(leaf);
  if (tabsEl === null) {
    return;
  }
  tabsEl.addClass(BROWSER_TAB_GROUP_CLASS);
  if (folderPath !== null && folderPath.length > 0) {
    tabsEl.dataset.folderPath = folderPath;
    return;
  }
  delete tabsEl.dataset.folderPath;
}

export function unmarkBrowserTabGroup(leaf: WorkspaceLeaf): void {
  const tabsEl = tabGroupElement(leaf);
  if (tabsEl === null) {
    return;
  }
  tabsEl.removeClass(BROWSER_TAB_GROUP_CLASS);
  delete tabsEl.dataset.folderPath;
}

function workspaceDocuments(app: App): Document[] {
  const docs = new Set<Document>();
  docs.add(activeDocument);
  app.workspace.iterateAllLeaves((leaf) => {
    docs.add(leaf.view.containerEl.ownerDocument);
  });
  return [...docs];
}

/**
 * Mark our popout file tabs when highlighting is off.
 * The main window and popouts without the folder browser stay unmarked.
 */
export function syncPlainTabHighlight(
  app: App,
  highlightTabFromBrowser: boolean,
): void {
  for (const doc of workspaceDocuments(app)) {
    const body = doc.body;
    const isPopoutWindow = body.classList.contains("is-popout-window");
    const hasFolderBrowser = doc.querySelector(`.${BROWSER_TAB_GROUP_CLASS}`) !== null;
    const plain = shouldNeutralizeTabHighlight(
      highlightTabFromBrowser,
      isPopoutWindow,
      hasFolderBrowser,
    );
    setClassEnabled(body, PLAIN_TABS_BODY_CLASS, plain);

    const groups = doc.querySelectorAll(".workspace-split.mod-root .workspace-tabs");
    for (const group of groups) {
      if (!isDomInstance(group, HTMLElement)) {
        continue;
      }
      const fileGroup = plain && !group.hasClass(BROWSER_TAB_GROUP_CLASS);
      setClassEnabled(group, FILE_TAB_GROUP_CLASS, fileGroup);
    }
  }
}

export function clearPlainTabHighlight(app: App): void {
  syncPlainTabHighlight(app, true);
}

function fileLeafInSameWindow(
  app: App,
  anchor: WorkspaceLeaf,
  path: string,
): WorkspaceLeaf | null {
  const container = anchor.getContainer();
  let match: WorkspaceLeaf | null = null;

  app.workspace.iterateAllLeaves((leaf) => {
    if (match !== null || leaf === anchor) {
      return;
    }
    if (leaf.getContainer() !== container || isBrowserTabGroup(leaf)) {
      return;
    }
    if (filePathOf(leaf) === path) {
      match = leaf;
    }
  });

  return match;
}

function fileTabGroupInSameWindow(
  app: App,
  anchor: WorkspaceLeaf,
): WorkspaceTabs | null {
  const container = anchor.getContainer();
  let tabs: WorkspaceTabs | null = null;

  app.workspace.iterateAllLeaves((leaf) => {
    if (tabs !== null || leaf === anchor) {
      return;
    }
    if (leaf.getContainer() !== container) {
      return;
    }
    if (
      leaf.view.getViewType() === FOLDER_BROWSER_VIEW_TYPE ||
      isBrowserTabGroup(leaf)
    ) {
      return;
    }
    if (leaf.parent instanceof WorkspaceTabs) {
      tabs = leaf.parent;
    }
  });

  return tabs;
}

/**
 * Dock the folder browser as a left split of the popout file leaf.
 * createLeafBySplit keeps the new leaf in the same window as the leaf it splits.
 */
export async function dockFolderBrowser(
  app: App,
  fileLeaf: WorkspaceLeaf,
  folderPath: string,
): Promise<WorkspaceLeaf> {
  const browserLeaf = app.workspace.createLeafBySplit(fileLeaf, "vertical", true);
  await browserLeaf.setViewState({
    type: FOLDER_BROWSER_VIEW_TYPE,
    active: false,
    state: { folderPath },
  });
  markBrowserTabGroup(browserLeaf, folderPath);
  sizeFolderBrowser(browserLeaf);
  return browserLeaf;
}

let protectingBrowserGroups = false;

/**
 * Keep files out of the browser tab group. A file opened there is moved to the
 * file tabs, and the browser view is restored if it was replaced.
 */
export async function protectBrowserTabGroups(app: App): Promise<void> {
  if (protectingBrowserGroups) {
    return;
  }
  protectingBrowserGroups = true;
  try {
    const groups = new Map<HTMLElement, WorkspaceLeaf[]>();
    app.workspace.iterateAllLeaves((leaf) => {
      const tabsEl = tabGroupElement(leaf);
      if (tabsEl === null || !tabsEl.hasClass(BROWSER_TAB_GROUP_CLASS)) {
        return;
      }
      const leaves = groups.get(tabsEl) ?? [];
      leaves.push(leaf);
      groups.set(tabsEl, leaves);
    });

    for (const [tabsEl, leaves] of groups) {
      const folderPath = tabsEl.dataset.folderPath ?? null;
      const browserLeaf =
        leaves.find((leaf) => leaf.view.getViewType() === FOLDER_BROWSER_VIEW_TYPE) ??
        null;
      const anchor = browserLeaf ?? leaves[0];
      if (anchor === undefined) {
        continue;
      }

      if (
        anchor.view.getViewType() !== FOLDER_BROWSER_VIEW_TYPE &&
        folderPath !== null
      ) {
        const replacedFile = fileFromLeaf(anchor);
        await anchor.setViewState({
          type: FOLDER_BROWSER_VIEW_TYPE,
          active: false,
          state: { folderPath },
        });
        markBrowserTabGroup(anchor, folderPath);
        sizeFolderBrowser(anchor);
        if (replacedFile !== null) {
          await openFileInSameWindow(app, anchor, replacedFile);
        }
      }

      for (const leaf of leaves) {
        if (leaf === anchor) {
          continue;
        }
        const file = fileFromLeaf(leaf);
        leaf.detach();
        if (file !== null) {
          await openFileInSameWindow(app, anchor, file);
        }
      }
    }
  } finally {
    protectingBrowserGroups = false;
  }
}

function fileFromLeaf(leaf: WorkspaceLeaf): TFile | null {
  const view = leaf.view as { file?: TFile | null };
  return view.file ?? null;
}

/** Open a file as a tab in the same popout, reusing a tab that already shows it. */
export async function openFileInSameWindow(
  app: App,
  anchor: WorkspaceLeaf,
  file: TFile,
): Promise<void> {
  const existing = fileLeafInSameWindow(app, anchor, file.path);
  if (existing !== null) {
    await app.workspace.revealLeaf(existing);
    app.workspace.setActiveLeaf(existing, { focus: true });
    return;
  }

  const tabs = fileTabGroupInSameWindow(app, anchor);
  const leaf =
    tabs === null
      ? app.workspace.createLeafBySplit(anchor, "vertical", false)
      : createTabInGroup(app, tabs, tabCount(app, tabs));

  try {
    await leaf.openFile(file, { active: true });
  } catch (error) {
    leaf.detach();
    throw error;
  }
  await app.workspace.revealLeaf(leaf);
}
