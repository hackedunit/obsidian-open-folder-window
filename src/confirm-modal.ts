import { Modal, Setting, type App } from "obsidian";
import { isDomInstance } from "./dom";

export interface ConfirmOpenOptions {
  fileCount: number;
  folderName: string;
}

/**
 * Ask before opening a large folder. Escape and Cancel both decline.
 * Tab moves between Cancel and Open. Enter activates the focused button.
 */
export class ConfirmOpenModal extends Modal {
  private settled = false;
  private resolveChoice: ((confirmed: boolean) => void) | null = null;

  constructor(
    app: App,
    private readonly options: ConfirmOpenOptions,
  ) {
    super(app);
  }

  prompt(): Promise<boolean> {
    return new Promise((resolve) => {
      this.resolveChoice = resolve;
      this.open();
    });
  }

  override onOpen(): void {
    const { contentEl } = this;
    const count = this.options.fileCount;
    const folderName = this.options.folderName;
    const fileWord = count === 1 ? "file" : "files";

    this.setTitle("Open files in a new window");
    contentEl.createEl("p", {
      text: `${folderName} has ${count} ${fileWord} that Obsidian can open. Open them all as tabs in a new window?`,
    });

    const buttons = new Setting(contentEl);

    buttons.addButton((button) => {
      button.setButtonText("Cancel").onClick(() => {
        this.finish(false);
      });
    });

    buttons.addButton((button) => {
      button
        .setButtonText("Open")
        .setCta()
        .onClick(() => {
          this.finish(true);
        });
    });

    const cancelButton = contentEl.querySelector("button");
    if (cancelButton !== null && isDomInstance(cancelButton, HTMLButtonElement)) {
      cancelButton.focus();
    }

    this.scope.register([], "Enter", () => {
      this.activateFocusedButton();
      return false;
    });
    this.scope.register([], " ", () => {
      this.activateFocusedButton();
      return false;
    });
  }

  private activateFocusedButton(): void {
    const active = this.contentEl.ownerDocument.activeElement;
    if (
      active !== null &&
      isDomInstance(active, HTMLButtonElement) &&
      this.contentEl.contains(active)
    ) {
      active.click();
    }
  }

  override onClose(): void {
    this.contentEl.empty();
    this.finish(false);
  }

  private finish(confirmed: boolean): void {
    if (this.settled) {
      return;
    }
    this.settled = true;
    this.resolveChoice?.(confirmed);
    this.resolveChoice = null;
    this.close();
  }
}
