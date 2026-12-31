import { describe, expect, it } from "vitest";
import { collectFolderFiles } from "../src/logic/collect-files";
import { file, folder } from "./helpers";

describe("collectFolderFiles", () => {
  const tree = folder("Notes", [
    file("b.md"),
    folder("Nested", [file("c.md", { path: "Nested/c.md" }), file("skip.bin")]),
    file("a.md"),
    folder("Empty", []),
  ]);

  it("returns only top-level files by default", () => {
    const names = collectFolderFiles(tree, false).map((item) => item.name);
    expect(names).toEqual(["b.md", "a.md"]);
  });

  it("walks nested folders when includeSubfolders is true", () => {
    const paths = collectFolderFiles(tree, true).map((item) => item.path);
    expect(paths).toEqual(["b.md", "Nested/c.md", "skip.bin", "a.md"]);
  });

  it("returns an empty list for an empty folder", () => {
    expect(collectFolderFiles(folder("Empty", []), false)).toEqual([]);
    expect(collectFolderFiles(folder("Empty", []), true)).toEqual([]);
  });
});
