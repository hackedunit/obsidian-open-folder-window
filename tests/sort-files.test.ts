import { describe, expect, it } from "vitest";
import { sortFiles } from "../src/logic/sort-files";
import { file } from "./helpers";

describe("sortFiles", () => {
  const files = [
    file("note10.md", { mtime: 30 }),
    file("Note2.md", { mtime: 10 }),
    file("alpha.md", { mtime: 20 }),
    file("beta.md", { mtime: 20 }),
  ];

  it("sorts names A to Z with natural, case-insensitive order", () => {
    expect(sortFiles(files, "name-asc").map((item) => item.name)).toEqual([
      "alpha.md",
      "beta.md",
      "Note2.md",
      "note10.md",
    ]);
  });

  it("sorts names Z to A", () => {
    expect(sortFiles(files, "name-desc").map((item) => item.name)).toEqual([
      "note10.md",
      "Note2.md",
      "beta.md",
      "alpha.md",
    ]);
  });

  it("sorts by modified time newest first, then by name", () => {
    expect(sortFiles(files, "modified-desc").map((item) => item.name)).toEqual([
      "note10.md",
      "alpha.md",
      "beta.md",
      "Note2.md",
    ]);
  });

  it("does not mutate the input list", () => {
    const original = [...files];
    sortFiles(files, "name-asc");
    expect(files).toEqual(original);
  });
});
