import { Plugin, Platform, TFolder } from "obsidian";
import {
  FOLDER_BROWSER_VIEW_TYPE,
  clearPlainTabHighlight,
  protectBrowserTabGroups,
  syncPlainTabHighlight,
} from "./adapters/popout-browser";
import { FolderBrowserView, refreshFolderBrowsers } from "./folder-browser-view";
import { normalizeSettings } from "./logic/settings";
import type { PluginSettings } from "./logic/types";
import { openFolderInNewWindow } from "./open-folder";
import { OpenFolderWindowSettingTab } from "./settings-tab";

export default class OpenFolderWindowPlugin extends Plugin {
  override settings: PluginSettings = normalizeSettings(null);

  override async onload(): Promise<void> {
    await this.loadSettings();

    this.registerView(
      FOLDER_BROWSER_VIEW_TYPE,
      (leaf) =>
        new FolderBrowserView(leaf, {
          getSortOrder: () => this.settings.sortOrder,
          highlightTabFromBrowser: () => this.settings.highlightTabFromBrowser,
          syncTabHighlight: () => this.syncTabHighlight(),
        }),
    );

    const protect = (): void => {
      void protectBrowserTabGroups(this.app);
      this.syncTabHighlight();
    };
    this.registerEvent(this.app.workspace.on("layout-change", protect));
    this.registerEvent(this.app.workspace.on("file-open", protect));
    this.app.workspace.onLayoutReady(() => {
      this.syncTabHighlight();
    });

    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (Platform.isMobile) {
          return;
        }
        if (!(file instanceof TFolder)) {
          return;
        }

        menu.addItem((item) => {
          item
            .setTitle("Open all files in new window")
            .setIcon("popup-open")
            .onClick(() => {
              void openFolderInNewWindow(this.app, file, this.settings);
            });
        });
      }),
    );

    this.addSettingTab(new OpenFolderWindowSettingTab(this.app, this));
  }

  async loadSettings(): Promise<void> {
    this.settings = normalizeSettings(await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    refreshFolderBrowsers(this.app);
    this.syncTabHighlight();
  }

  override onunload(): void {
    clearPlainTabHighlight(this.app);
  }

  syncTabHighlight(): void {
    syncPlainTabHighlight(this.app, this.settings.highlightTabFromBrowser);
  }
}
