import {
  DEFAULT_SETTINGS,
  SORT_ORDERS,
  type PluginSettings,
  type SortOrder,
} from "./types";

function isSortOrder(value: unknown): value is SortOrder {
  return typeof value === "string" && SORT_ORDERS.includes(value as SortOrder);
}

export function normalizeThreshold(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SETTINGS.confirmationThreshold;
  }
  const rounded = Math.floor(value);
  if (rounded < 0) {
    return 0;
  }
  return rounded;
}

export function normalizeSettings(raw: unknown): PluginSettings {
  if (raw === null || typeof raw !== "object") {
    return { ...DEFAULT_SETTINGS };
  }

  const data = raw as Record<string, unknown>;
  return {
    includeSubfolders: data.includeSubfolders === true,
    confirmationThreshold: normalizeThreshold(data.confirmationThreshold),
    sortOrder: isSortOrder(data.sortOrder)
      ? data.sortOrder
      : DEFAULT_SETTINGS.sortOrder,
    showFolderBrowser: data.showFolderBrowser !== false,
    highlightTabFromBrowser: data.highlightTabFromBrowser !== false,
  };
}
