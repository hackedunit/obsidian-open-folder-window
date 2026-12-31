import {
  ItemView,
  Menu,
  Notice,
  TFile,
  setIcon,
  type ViewStateResult,
  type WorkspaceLeaf,
} from "obsidian";
import { isDomInstance } from "./dom";
import { createBrowserTreeSource } from "./adapters/browser-source";
import { toVaultFile } from "./adapters/vault-tree";
import { createOpenableCheck } from "./adapters/view-registry";
import { readBrowserTree } from "./logic/browser-source";
import {
  FOLDER_BROWSER_VIEW_TYPE,
  markBrowserTabGroup,
  openFileInSameWindow,
  unmarkBrowserTabGroup,
} from "./adapters/popout-browser";
import { applyBrowserEvent } from "./logic/browser-events";
import { browserFileLabel } from "./logic/browser-file-label";
import {
  buildBrowserTree,
  flattenVisibleTree,
  nestedFolderPaths,
} from "./logic/browser-tree";
import { CollapseState } from "./logic/collapse-state";
import type { SortOrder, VaultFolder, VaultNode } from "./logic/types";

export interface FolderBrowserHost {
  getSortOrder(): SortOrder;
  highlightTabFromBrowser(): boolean;
  syncTabHighlight(): void;
}

export class FolderBrowserView extends ItemView {
  private folderPath: string | null = null;
  private readonly collapse = new CollapseState();
  private focusedPath: string | null = null;
  private activeFilePath: string | null = null;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly host: FolderBrowserHost,
  ) {
    super(leaf);
  }

  override getViewType(): string {
    return FOLDER_BROWSER_VIEW_TYPE;
  }

  override getDisplayText(): string {
    if (this.folderPath === null || this.folderPath.length === 0) {
      return "Folder";
    }
    const parts = this.folderPath.split("/");
    return parts[parts.length - 1] ?? "Folder";
  }

  override getIcon(): string {
    return "folder";
  }

  override getState(): Record<string, unknown> {
    return { folderPath: this.folderPath };
  }

  override async setState(state: unknown, result: ViewStateResult): Promise<void> {
    if (state !== null && typeof state === "object" && "folderPath" in state) {
      const folderPath = (state as { folderPath?: unknown }).folderPath;
      this.folderPath = typeof folderPath === "string" ? folderPath : null;
    }
    await super.setState(state, result);
    this.syncHeader();
    markBrowserTabGroup(this.leaf, this.folderPath);
    this.render();
  }

  override async onOpen(): Promise<void> {
    this.contentEl.addClass("open-folder-window-browser");
    this.contentEl.setAttribute("role", "tree");
    this.contentEl.setAttribute("aria-label", "Folder browser");
    this.contentEl.tabIndex = 0;

    this.registerDomEvent(this.contentEl, "keydown", (event) => {
      const target = event.targetNode;
      if (
        target !== null &&
        isDomInstance(target, HTMLElement) &&
        target.closest(".open-folder-window-browser-header") !== null
      ) {
        return;
      }
      this.onKeyDown(event);
    });

    this.registerEvent(
      this.app.vault.on("create", (file) => {
        this.onVaultEvent({ type: "create", path: file.path });
      }),
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        this.collapse.remove(file.path);
        this.onVaultEvent({ type: "delete", path: file.path });
      }),
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        this.collapse.rename(oldPath, file.path);
        this.onVaultEvent({ type: "rename", path: file.path, oldPath });
      }),
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        this.syncActiveFile(leaf);
      }),
    );
    this.registerEvent(
      this.app.workspace.on("file-open", () => {
        this.syncActiveFile();
      }),
    );

    this.syncActiveFile();
    this.syncHeader();
    markBrowserTabGroup(this.leaf, this.folderPath);
    this.host.syncTabHighlight();
    this.render();
  }

  override async onClose(): Promise<void> {
    unmarkBrowserTabGroup(this.leaf);
    this.host.syncTabHighlight();
  }

  refreshFromSettings(): void {
    this.render();
  }

  private onVaultEvent(
    event:
      | { type: "create"; path: string }
      | { type: "delete"; path: string }
      | { type: "rename"; path: string; oldPath: string },
  ): void {
    const update = applyBrowserEvent(this.folderPath, event);
    this.folderPath = update.rootPath;
    if (update.refresh) {
      this.syncHeader();
      markBrowserTabGroup(this.leaf, this.folderPath);
      this.render();
    }
  }

  private syncHeader(): void {
    const header = this.containerEl.querySelector(".view-header-title");
    if (header !== null && isDomInstance(header, HTMLElement)) {
      header.setText(this.getDisplayText());
    }
  }

  private renderBrowserHeader(tree: VaultFolder | null): void {
    const header = this.contentEl.createDiv({
      cls: "nav-header open-folder-window-browser-header",
    });
    header.createDiv({
      cls: "open-folder-window-browser-title",
      text: this.getDisplayText(),
    });

    const buttons = header.createDiv({ cls: "nav-buttons-container" });
    const collapseAll = buttons.createEl("button", {
      cls: "clickable-icon nav-action-button",
      attr: {
        type: "button",
        "aria-label": "Collapse all",
      },
    });
    setIcon(collapseAll, "chevrons-down-up");
    collapseAll.disabled = tree === null;
    collapseAll.addEventListener("click", (event) => {
      event.preventDefault();
      this.collapseAllFolders();
    });
  }

  private collapseAllFolders(): void {
    const tree = this.currentTree();
    if (tree === null) {
      return;
    }
    this.collapse.collapseAll(nestedFolderPaths(tree));
    this.render();
    const button = this.contentEl.querySelector(
      ".open-folder-window-browser-header .nav-action-button",
    );
    if (button !== null && isDomInstance(button, HTMLElement)) {
      button.focus();
    }
  }

  private leafInThisWindow(
    leaf: WorkspaceLeaf | null = this.app.workspace.getMostRecentLeaf(
      this.leaf.getContainer(),
    ),
  ): WorkspaceLeaf | null {
    if (leaf === null || leaf.getContainer() !== this.leaf.getContainer()) {
      return null;
    }
    return leaf;
  }

  private syncActiveFile(
    leaf: WorkspaceLeaf | null = this.app.workspace.getMostRecentLeaf(
      this.leaf.getContainer(),
    ),
  ): void {
    const active = this.leafInThisWindow(leaf);
    if (active === null) {
      return;
    }
    if (active.view.getViewType() === FOLDER_BROWSER_VIEW_TYPE) {
      // Focusing the browser must not replace the file that is open in this window.
      if (
        this.activeFilePath !== null &&
        this.fileIsOpenInSameWindow(this.activeFilePath)
      ) {
        return;
      }
      const fallback = this.filePathInSameWindow();
      if (fallback === null || fallback === this.activeFilePath) {
        return;
      }
      this.activeFilePath = fallback;
      this.render();
      return;
    }
    const file = fileFromView(active);
    const nextPath = file?.path ?? null;
    if (nextPath === this.activeFilePath) {
      return;
    }
    this.activeFilePath = nextPath;
    this.render();
  }

  private fileIsOpenInSameWindow(path: string): boolean {
    const container = this.leaf.getContainer();
    let found = false;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (found || leaf === this.leaf) {
        return;
      }
      if (leaf.getContainer() !== container) {
        return;
      }
      const file = fileFromView(leaf);
      if (file !== null && file.path === path) {
        found = true;
      }
    });
    return found;
  }

  private filePathInSameWindow(): string | null {
    const container = this.leaf.getContainer();
    let path: string | null = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (path !== null || leaf === this.leaf) {
        return;
      }
      if (leaf.getContainer() !== container) {
        return;
      }
      const file = fileFromView(leaf);
      if (file !== null && leaf.view.getViewType() !== FOLDER_BROWSER_VIEW_TYPE) {
        // Prefer the active file leaf when one is marked active in this window.
        if (leaf === this.leafInThisWindow() || path === null) {
          path = file.path;
        }
      }
    });
    return path;
  }

  private currentTree(): VaultFolder | null {
    if (this.folderPath === null) {
      return null;
    }
    const folder = readBrowserTree(createBrowserTreeSource(this.app), this.folderPath);
    if (folder === null) {
      return null;
    }
    return buildBrowserTree(folder, this.host.getSortOrder());
  }

  private render(): void {
    const tree = this.currentTree();
    const activeBefore = this.contentEl.ownerDocument.activeElement;
    const headerHadFocus =
      activeBefore !== null &&
      isDomInstance(activeBefore, HTMLElement) &&
      activeBefore.closest(".open-folder-window-browser-header") !== null;
    this.contentEl.empty();
    this.renderBrowserHeader(tree);

    if (tree === null) {
      const empty = this.contentEl.createDiv({
        cls: "open-folder-window-browser-empty",
        text: "This folder is no longer in the vault.",
      });
      empty.setAttribute("role", "status");
      return;
    }

    const container = this.contentEl.createDiv({ cls: "nav-files-container" });
    this.renderChildren(container, tree, 1);

    if (headerHadFocus) {
      const button = this.contentEl.querySelector(
        ".open-folder-window-browser-header .nav-action-button",
      );
      if (button !== null && isDomInstance(button, HTMLElement)) {
        button.focus();
      }
      return;
    }

    const active = this.contentEl.ownerDocument.activeElement;
    const focusInside =
      active === this.contentEl || (active !== null && this.contentEl.contains(active));
    const browserIsActive =
      this.app.workspace.getActiveViewOfType(FolderBrowserView) === this;
    if (this.focusedPath !== null && (focusInside || browserIsActive)) {
      const focused = this.contentEl.querySelector(
        `[data-path="${cssEscape(this.focusedPath)}"]`,
      );
      if (focused !== null && isDomInstance(focused, HTMLElement)) {
        focused.tabIndex = 0;
        focused.focus();
      }
    }
  }

  private renderChildren(
    parent: HTMLElement,
    folder: VaultFolder,
    level: number,
  ): void {
    for (const child of folder.children) {
      if (child.kind === "folder") {
        this.renderFolder(parent, child, level);
      } else {
        this.renderFile(parent, child, level);
      }
    }
  }

  private renderFolder(parent: HTMLElement, folder: VaultFolder, level: number): void {
    const collapsed = this.collapse.isCollapsed(folder.path);
    const item = parent.createDiv({ cls: "tree-item nav-folder" });
    if (collapsed) {
      item.addClass("is-collapsed");
    }

    const self = item.createDiv({
      cls: "tree-item-self nav-folder-title is-clickable mod-collapsible",
    });
    self.dataset.path = folder.path;
    self.dataset.kind = "folder";
    self.tabIndex = -1;
    self.setAttribute("role", "treeitem");
    self.setAttribute("aria-expanded", collapsed ? "false" : "true");
    self.setAttribute("aria-level", String(level));
    self.setAttribute(
      "aria-label",
      `Folder ${folder.name}, ${collapsed ? "collapsed" : "expanded"}`,
    );
    self.setAttribute("aria-selected", "false");

    const icon = self.createDiv({ cls: "tree-item-icon collapse-icon" });
    setIcon(icon, "right-triangle");
    if (collapsed) {
      icon.addClass("is-collapsed");
    }
    self.createDiv({
      cls: "tree-item-inner nav-folder-title-content",
      text: folder.name,
    });

    self.addEventListener("click", (event) => {
      event.preventDefault();
      this.focusedPath = folder.path;
      this.collapse.toggle(folder.path);
      this.render();
    });
    self.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      this.showFileMenu(event, folder.path);
    });

    if (!collapsed) {
      const children = item.createDiv({ cls: "tree-item-children" });
      children.setAttribute("role", "group");
      this.renderChildren(children, folder, level + 1);
    }
  }

  private renderFile(
    parent: HTMLElement,
    file: Extract<VaultNode, { kind: "file" }>,
    level: number,
  ): void {
    const item = parent.createDiv({ cls: "tree-item nav-file" });
    const self = item.createDiv({ cls: "tree-item-self nav-file-title is-clickable" });
    self.dataset.path = file.path;
    self.dataset.kind = "file";
    self.tabIndex = -1;
    self.setAttribute("role", "treeitem");
    self.setAttribute("aria-level", String(level));
    self.setAttribute("aria-label", `File ${file.name}`);
    const active = this.activeFilePath === file.path;
    self.setAttribute("aria-selected", active ? "true" : "false");
    if (active) {
      self.addClass("is-active");
    }
    const label = browserFileLabel(file.name, file.extension);
    self.createDiv({
      cls: "tree-item-inner nav-file-title-content",
      text: label.title,
    });
    if (label.tag !== null) {
      self.createDiv({ cls: "nav-file-tag", text: label.tag });
    }

    self.addEventListener("click", (event) => {
      event.preventDefault();
      this.focusedPath = file.path;
      void this.openPath(file.path);
    });
    self.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      this.showFileMenu(event, file.path);
    });
  }

  private onKeyDown(event: KeyboardEvent): void {
    const tree = this.currentTree();
    if (tree === null) {
      return;
    }

    const rows = flattenVisibleTree(tree, this.collapse.snapshot());
    if (rows.length === 0) {
      return;
    }

    const currentIndex = rows.findIndex((row) => row.path === this.focusedPath);
    const current = currentIndex >= 0 ? rows[currentIndex] : undefined;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next =
        rows[
          Math.min(
            rows.length - 1,
            Math.max(0, currentIndex) + (currentIndex < 0 ? 0 : 1),
          )
        ];
      this.focusRow(next);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = rows[Math.max(0, (currentIndex < 0 ? 0 : currentIndex) - 1)];
      this.focusRow(next);
      return;
    }
    if (event.key === "ArrowRight" && current?.kind === "folder") {
      event.preventDefault();
      if (this.collapse.isCollapsed(current.path)) {
        this.collapse.setCollapsed(current.path, false);
        this.render();
        return;
      }
      const child = current.children[0];
      if (child !== undefined) {
        this.focusRow(child);
      }
      return;
    }
    if (event.key === "ArrowLeft" && current !== undefined) {
      event.preventDefault();
      if (current.kind === "folder" && !this.collapse.isCollapsed(current.path)) {
        this.collapse.setCollapsed(current.path, true);
        this.render();
        return;
      }
      const parentPath = parentFolderPath(current.path, this.folderPath);
      if (parentPath !== null) {
        const parent = rows.find((row) => row.path === parentPath);
        this.focusRow(parent);
      }
      return;
    }
    if (event.key === "Enter" && current !== undefined) {
      event.preventDefault();
      if (current.kind === "folder") {
        this.collapse.toggle(current.path);
        this.render();
        return;
      }
      void this.openPath(current.path);
    }
  }

  private focusRow(row: VaultNode | undefined): void {
    if (row === undefined) {
      return;
    }
    this.focusedPath = row.path;
    this.render();
  }

  private async openPath(path: string): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) {
      return;
    }
    if (!createOpenableCheck(this.app)(toVaultFile(file))) {
      new Notice("Obsidian cannot open this file.");
      return;
    }
    try {
      await openFileInSameWindow(this.app, this.leaf, file);
      this.activeFilePath = file.path;
      if (!this.host.highlightTabFromBrowser()) {
        // Keep keyboard focus in the browser. The neutral tab style does not
        // depend on which group is focused.
        this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
      }
      this.render();
    } catch {
      new Notice("Could not open this file in the window.");
    }
  }

  private showFileMenu(event: MouseEvent, path: string): void {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (file === null) {
      return;
    }
    const menu = new Menu();
    this.app.workspace.trigger(
      "file-menu",
      menu,
      file,
      "open-folder-window",
      this.leaf,
    );
    menu.showAtMouseEvent(event);
  }
}

function fileFromView(leaf: WorkspaceLeaf): TFile | null {
  const view = leaf.view as { file?: TFile | null };
  return view.file ?? null;
}

function parentFolderPath(path: string, rootPath: string | null): string | null {
  const slash = path.lastIndexOf("/");
  if (slash < 0) {
    return null;
  }
  const parent = path.slice(0, slash);
  if (rootPath !== null && parent === rootPath) {
    return null;
  }
  return parent;
}

function cssEscape(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/"/g, '\\"');
}

export function refreshFolderBrowsers(app: {
  workspace: { getLeavesOfType(type: string): WorkspaceLeaf[] };
}): void {
  for (const leaf of app.workspace.getLeavesOfType(FOLDER_BROWSER_VIEW_TYPE)) {
    if (leaf.view instanceof FolderBrowserView) {
      leaf.view.refreshFromSettings();
    }
  }
}
