import { describe, expect, it } from "vitest";
import {
  buildBrowserTree,
  flattenVisibleTree,
  nestedFolderPaths,
} from "../src/logic/browser-tree";
import { file, folder } from "./helpers";

describe("buildBrowserTree", () => {
  const tree = folder("Notes", [
    file("zeta.md", { mtime: 1 }),
    folder("Later", [
      file("note10.md", { path: "Later/note10.md", mtime: 4 }),
      file("Note2.md", { path: "Later/Note2.md", mtime: 8 }),
    ]),
    file("alpha.md", { mtime: 3 }),
    folder("Empty", []),
  ]);

  it("keeps the full subtree and puts folders before files", () => {
    const built = buildBrowserTree(tree, "name-asc");
    expect(built.children.map((child) => child.name)).toEqual([
      "Empty",
      "Later",
      "alpha.md",
      "zeta.md",
    ]);
    const later = built.children[1];
    expect(later?.kind).toBe("folder");
    if (later?.kind === "folder") {
      expect(later.children.map((child) => child.name)).toEqual([
        "Note2.md",
        "note10.md",
      ]);
    }
  });

  it("sorts files Z to A", () => {
    const built = buildBrowserTree(tree, "name-desc");
    expect(built.children.map((child) => child.name)).toEqual([
      "Empty",
      "Later",
      "zeta.md",
      "alpha.md",
    ]);
  });

  it("sorts files by modified time newest first", () => {
    const built = buildBrowserTree(tree, "modified-desc");
    expect(built.children.map((child) => child.name)).toEqual([
      "Empty",
      "Later",
      "alpha.md",
      "zeta.md",
    ]);
    const later = built.children[1];
    if (later?.kind === "folder") {
      expect(later.children.map((child) => child.name)).toEqual([
        "Note2.md",
        "note10.md",
      ]);
    }
  });
});

describe("flattenVisibleTree", () => {
  it("hides children of collapsed folders", () => {
    const built = buildBrowserTree(
      folder("Notes", [
        folder("Later", [file("nested.md", { path: "Later/nested.md" })]),
        file("alpha.md"),
      ]),
      "name-asc",
    );

    expect(flattenVisibleTree(built, new Set()).map((row) => row.path)).toEqual([
      "Later",
      "Later/nested.md",
      "alpha.md",
    ]);
    expect(
      flattenVisibleTree(built, new Set(["Later"])).map((row) => row.path),
    ).toEqual(["Later", "alpha.md"]);
  });

  it("lists nested folders for collapse all and hides their children", () => {
    const built = buildBrowserTree(
      folder("Notes", [
        folder(
          "Later",
          [
            folder(
              "Deep",
              [file("nested.md", { path: "Later/Deep/nested.md" })],
              "Later/Deep",
            ),
          ],
          "Later",
        ),
        file("alpha.md"),
      ]),
      "name-asc",
    );

    expect(nestedFolderPaths(built)).toEqual(["Later", "Later/Deep"]);
    expect(
      flattenVisibleTree(built, new Set(nestedFolderPaths(built))).map(
        (row) => row.path,
      ),
    ).toEqual(["Later", "alpha.md"]);
  });
});
