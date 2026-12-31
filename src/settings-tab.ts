import { PluginSettingTab, Setting, type App } from "obsidian";
import { normalizeThreshold } from "./logic/settings";
import type OpenFolderWindowPlugin from "./main";

export class OpenFolderWindowSettingTab extends PluginSettingTab {
  plugin: OpenFolderWindowPlugin;

  constructor(app: App, plugin: OpenFolderWindowPlugin) {
    super(app, plugin);
    this.plugin = plugin;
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
