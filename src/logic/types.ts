export type SortOrder = "name-asc" | "name-desc" | "modified-desc";

export interface PluginSettings {
  includeSubfolders: boolean;
  confirmationThreshold: number;
  sortOrder: SortOrder;
  showFolderBrowser: boolean;
  highlightTabFromBrowser: boolean;
}

export interface VaultFile {
  kind: "file";
  name: string;
  path: string;
  extension: string;
  mtime: number;
}

export interface VaultFolder {
  kind: "folder";
  name: string;
  path: string;
  children: VaultNode[];
}

export type VaultNode = VaultFile | VaultFolder;

export const SORT_ORDERS: readonly SortOrder[] = [
  "name-asc",
  "name-desc",
  "modified-desc",
];

export const DEFAULT_SETTINGS: PluginSettings = {
  includeSubfolders: false,
  confirmationThreshold: 20,
  sortOrder: "name-asc",
  showFolderBrowser: true,
  highlightTabFromBrowser: true,
};
