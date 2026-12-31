import { describe, expect, it } from "vitest";
import { readBrowserTree, type BrowserTreeSource } from "../src/logic/browser-source";
import { applyBrowserEvent, pathIsInside } from "../src/logic/browser-events";
import { buildBrowserTree } from "../src/logic/browser-tree";
import { CollapseState } from "../src/logic/collapse-state";
import { file, folder } from "./helpers";

describe("pathIsInside", () => {
  it("matches the root and its descendants only", () => {
    expect(pathIsInside("Notes", "Notes")).toBe(true);
    expect(pathIsInside("Notes", "Notes/alpha.md")).toBe(true);
    expect(pathIsInside("Notes", "Notebook/alpha.md")).toBe(false);
    expect(pathIsInside("Notes", "Other/Notes.md")).toBe(false);
  });
});

describe("applyBrowserEvent", () => {
  it("refreshes when a file is created inside the root", () => {
    expect(
      applyBrowserEvent("Notes", { type: "create", path: "Notes/new.md" }),
    ).toEqual({ rootPath: "Notes", refresh: true });
  });

  it("ignores creates outside the root", () => {
    expect(
      applyBrowserEvent("Notes", { type: "create", path: "Other/new.md" }),
    ).toEqual({ rootPath: "Notes", refresh: false });
  });

  it("follows a renamed root folder", () => {
    expect(
      applyBrowserEvent("Notes", {
        type: "rename",
        path: "Archive",
        oldPath: "Notes",
      }),
    ).toEqual({ rootPath: "Archive", refresh: true });
  });

  it("follows a renamed parent of the root", () => {
    expect(
      applyBrowserEvent("Inbox/Notes", {
        type: "rename",
        path: "Mail",
        oldPath: "Inbox",
      }),
    ).toEqual({ rootPath: "Mail/Notes", refresh: true });
  });

  it("refreshes when a nested file moves into the root", () => {
    expect(
      applyBrowserEvent("Notes", {
        type: "rename",
        path: "Notes/moved.md",
        oldPath: "Other/moved.md",
      }),
    ).toEqual({ rootPath: "Notes", refresh: true });
  });

  it("clears the root when the folder is deleted", () => {
    expect(applyBrowserEvent("Notes", { type: "delete", path: "Notes" })).toEqual({
      rootPath: null,
      refresh: true,
    });
  });

  it("refreshes when a nested file is deleted", () => {
    expect(
      applyBrowserEvent("Notes", { type: "delete", path: "Notes/alpha.md" }),
    ).toEqual({ rootPath: "Notes", refresh: true });
  });
});

describe("readBrowserTree", () => {
  it("rebuilds from the adapter after a vault change", () => {
    let current = folder("Notes", [file("alpha.md", { path: "Notes/alpha.md" })]);
    const source: BrowserTreeSource = {
      getFolder(path) {
        return path === current.path ? current : null;
      },
    };

    const before = readBrowserTree(source, "Notes");
    expect(before?.children.map((child) => child.name)).toEqual(["alpha.md"]);

    current = folder("Notes", [
      file("alpha.md", { path: "Notes/alpha.md" }),
      file("beta.md", { path: "Notes/beta.md" }),
    ]);
    const after = readBrowserTree(source, "Notes");
    expect(after).not.toBeNull();
    if (after !== null) {
      expect(
        buildBrowserTree(after, "name-asc").children.map((child) => child.name),
      ).toEqual(["alpha.md", "beta.md"]);
    }
  });

  it("returns null when the adapter no longer has the folder", () => {
    const source: BrowserTreeSource = {
      getFolder() {
        return null;
      },
    };
    expect(readBrowserTree(source, "Notes")).toBeNull();
  });
});

describe("CollapseState", () => {
  it("remembers collapse for the session and follows renames", () => {
    const state = new CollapseState();
    state.setCollapsed("Notes/Later", true);
    expect(state.isCollapsed("Notes/Later")).toBe(true);

    state.rename("Notes", "Archive");
    expect(state.isCollapsed("Notes/Later")).toBe(false);
    expect(state.isCollapsed("Archive/Later")).toBe(true);

    state.remove("Archive");
    expect(state.isCollapsed("Archive/Later")).toBe(false);
  });

  it("collapses every listed folder", () => {
    const state = new CollapseState();
    state.collapseAll(["Notes/Later", "Notes/Later/Deep"]);
    expect(state.isCollapsed("Notes/Later")).toBe(true);
    expect(state.isCollapsed("Notes/Later/Deep")).toBe(true);
    expect(state.isCollapsed("Notes/Other")).toBe(false);
  });
});
