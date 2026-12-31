import { describe, expect, it } from "vitest";
import { filterOpenableFiles } from "../src/logic/filter-openable";
import {
  isBuiltinOpenableExtension,
  normalizeExtension,
} from "../src/logic/openable-extensions";
import { file } from "./helpers";

describe("filterOpenableFiles", () => {
  it("keeps files the checker accepts and drops the rest", () => {
    const files = [
      file("note.md"),
      file("sheet.canvas"),
      file("archive.zip"),
      file("photo.PNG", { extension: "PNG" }),
    ];

    const kept = filterOpenableFiles(files, (item) =>
      isBuiltinOpenableExtension(item.extension),
    );

    expect(kept.map((item) => item.name)).toEqual([
      "note.md",
      "sheet.canvas",
      "photo.PNG",
    ]);
  });

  it("returns an empty list when nothing is openable", () => {
    const kept = filterOpenableFiles(
      [file("data.zip"), file("readme.txt")],
      () => false,
    );
    expect(kept).toEqual([]);
  });
});

describe("builtin openable extensions", () => {
  it("normalizes case and a leading dot", () => {
    expect(normalizeExtension(".MD")).toBe("md");
    expect(isBuiltinOpenableExtension(".PDF")).toBe(true);
    expect(isBuiltinOpenableExtension("exe")).toBe(false);
  });
});
