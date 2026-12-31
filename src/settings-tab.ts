import { PluginSettingTab, type App, type SettingDefinitionItem } from "obsidian";
import { refreshFolderBrowsers } from "./folder-browser-view";
import { normalizeThreshold } from "./logic/settings";
import type OpenFolderWindowPlugin from "./main";

export class OpenFolderWindowSettingTab extends PluginSettingTab {
  plugin: OpenFolderWindowPlugin;

  constructor(app: App, plugin: OpenFolderWindowPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  override getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        name: "Include subfolders",
        desc: "Open files in nested folders as well as files in the chosen folder.",
        control: { type: "toggle", key: "includeSubfolders" },
      },
      {
        name: "Confirmation threshold",
        desc: "Ask before opening when the folder has more files than this number. The default is 20.",
        control: {
          type: "number",
          key: "confirmationThreshold",
          placeholder: "20",
          min: 0,
          step: 1,
          defaultValue: 20,
        },
      },
      {
        name: "Show folder browser",
        desc: "Show the opened folder as a tree on the left side of the new window.",
        control: { type: "toggle", key: "showFolderBrowser" },
      },
      {
        name: "Highlight tab when opening from browser",
        desc: "When on, the file tab uses the theme highlight. When off, the active file tab in this window stays neutral and the browser keeps focus.",
        control: { type: "toggle", key: "highlightTabFromBrowser" },
      },
      {
        name: "Sort order",
        desc: "Choose the order of tabs and files in the folder browser.",
        control: {
          type: "dropdown",
          key: "sortOrder",
          defaultValue: "name-asc",
          options: {
            "name-asc": "Name A to Z",
            "name-desc": "Name Z to A",
            "modified-desc": "Modified newest first",
          },
        },
      },
    ];
  }

  override async setControlValue(key: string, value: unknown): Promise<void> {
    const next =
      key === "confirmationThreshold"
        ? normalizeThreshold(typeof value === "number" ? value : Number(value))
        : value;
    await super.setControlValue(key, next);
    refreshFolderBrowsers(this.app);
    this.plugin.syncTabHighlight();
  }
}
