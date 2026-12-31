import { describe, expect, it } from "vitest";
import { normalizeSettings, normalizeThreshold } from "../src/logic/settings";
import { DEFAULT_SETTINGS } from "../src/logic/types";

describe("normalizeSettings", () => {
  it("returns defaults for missing or invalid data", () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings("nope")).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({})).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.highlightTabFromBrowser).toBe(true);
  });

  it("keeps valid saved values", () => {
    expect(
      normalizeSettings({
        includeSubfolders: true,
        confirmationThreshold: 5,
        sortOrder: "modified-desc",
        showFolderBrowser: false,
        highlightTabFromBrowser: false,
      }),
    ).toEqual({
      includeSubfolders: true,
      confirmationThreshold: 5,
      sortOrder: "modified-desc",
      showFolderBrowser: false,
      highlightTabFromBrowser: false,
    });
  });

  it("rejects unknown sort orders and non-boolean subfolder flags", () => {
    expect(
      normalizeSettings({
        includeSubfolders: "yes",
        confirmationThreshold: 8,
        sortOrder: "size",
      }),
    ).toEqual({
      includeSubfolders: false,
      confirmationThreshold: 8,
      sortOrder: "name-asc",
      showFolderBrowser: true,
      highlightTabFromBrowser: true,
    });
  });

  it("defaults tab highlighting to on and keeps an explicit off value", () => {
    expect(normalizeSettings({}).highlightTabFromBrowser).toBe(true);
    expect(
      normalizeSettings({ highlightTabFromBrowser: false }).highlightTabFromBrowser,
    ).toBe(false);
    expect(
      normalizeSettings({ highlightTabFromBrowser: "no" }).highlightTabFromBrowser,
    ).toBe(true);
  });

  it("defaults the folder browser to on and keeps an explicit off value", () => {
    expect(normalizeSettings({}).showFolderBrowser).toBe(true);
    expect(normalizeSettings({ showFolderBrowser: false }).showFolderBrowser).toBe(
      false,
    );
  });
});

describe("normalizeThreshold", () => {
  it("floors finite numbers and clamps negatives to 0", () => {
    expect(normalizeThreshold(20.9)).toBe(20);
    expect(normalizeThreshold(-3)).toBe(0);
  });

  it("falls back to the default for non-numeric values", () => {
    expect(normalizeThreshold("8")).toBe(20);
    expect(normalizeThreshold(Number.NaN)).toBe(20);
  });
});
