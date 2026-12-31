export const PLAIN_TABS_BODY_CLASS = "open-folder-window-plain-tabs";
export const FILE_TAB_GROUP_CLASS = "open-folder-window-file-tabs";

/** Neutral tab styling applies only in our popouts, and only while highlighting is off. */
export function shouldNeutralizeTabHighlight(
  highlightTabFromBrowser: boolean,
  isPopoutWindow: boolean,
  hasFolderBrowser: boolean,
): boolean {
  return !highlightTabFromBrowser && isPopoutWindow && hasFolderBrowser;
}

export interface ClassListTarget {
  addClass(cls: string): void;
  removeClass(cls: string): void;
}

export function setClassEnabled(
  target: ClassListTarget,
  cls: string,
  enabled: boolean,
): void {
  if (enabled) {
    target.addClass(cls);
    return;
  }
  target.removeClass(cls);
}
