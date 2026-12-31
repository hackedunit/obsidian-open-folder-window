import {
  PluginSettingTab,
  Setting,
  type App,
  type SettingDefinitionItem,
} from "obsidian";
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

  override display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Include subfolders")
      .setDesc("Open files in nested folders as well as files in the chosen folder.")
      .addToggle((toggle) => {
        toggle
          .setValue(this.plugin.settings.includeSubfolders)
          .onChange(async (value) => {
            this.plugin.settings.includeSubfolders = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Confirmation threshold")
      .setDesc(
        "Ask before opening when the folder has more files than this number. The default is 20.",
      )
      .addText((text) => {
        text
          .setPlaceholder("20")
          .setValue(String(this.plugin.settings.confirmationThreshold))
          .onChange(async (value) => {
            const parsed = Number(value);
            this.plugin.settings.confirmationThreshold = normalizeThreshold(parsed);
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "number";
        text.inputEl.min = "0";
        text.inputEl.step = "1";
      });

    new Setting(containerEl)
      .setName("Show folder browser")
      .setDesc("Show the opened folder as a tree on the left side of the new window.")
      .addToggle((toggle) => {
        toggle
          .setValue(this.plugin.settings.showFolderBrowser)
          .onChange(async (value) => {
            this.plugin.settings.showFolderBrowser = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Highlight tab when opening from browser")
      .setDesc(
        "When on, the file tab uses the theme highlight. When off, the active file tab in this window stays neutral and the browser keeps focus.",
      )
      .addToggle((toggle) => {
        toggle
          .setValue(this.plugin.settings.highlightTabFromBrowser)
          .onChange(async (value) => {
            this.plugin.settings.highlightTabFromBrowser = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Sort order")
      .setDesc("Choose the order of tabs and files in the folder browser.")
      .addDropdown((dropdown) => {
        dropdown
          .addOption("name-asc", "Name A to Z")
          .addOption("name-desc", "Name Z to A")
          .addOption("modified-desc", "Modified newest first")
          .setValue(this.plugin.settings.sortOrder)
          .onChange(async (value) => {
            if (
              value === "name-asc" ||
              value === "name-desc" ||
              value === "modified-desc"
            ) {
              this.plugin.settings.sortOrder = value;
              await this.plugin.saveSettings();
            }
          });
      });
  }
}
