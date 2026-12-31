import { describe, expect, it } from "vitest";
import { isBuiltinOpenableExtension } from "../src/logic/openable-extensions";
import { prepareFolderFiles } from "../src/logic/prepare-files";
import { DEFAULT_SETTINGS } from "../src/logic/types";
import { file, folder } from "./helpers";

describe("prepareFolderFiles", () => {
  const tree = folder("Inbox", [
    file("zeta.md", { mtime: 1 }),
    file("skip.zip", { extension: "zip", mtime: 9 }),
    folder("Later", [
      file("alpha.md", { path: "Later/alpha.md", mtime: 5 }),
      file("photo.png", { path: "Later/photo.png", extension: "png", mtime: 8 }),
    ]),
    file("beta.md", { mtime: 3 }),
  ]);

  const isOpenable = (item: { extension: string }) =>
    isBuiltinOpenableExtension(item.extension);

  it("filters, skips nested files, and sorts by name with default settings", () => {
    const prepared = prepareFolderFiles(tree, DEFAULT_SETTINGS, isOpenable);
    expect(prepared.map((item) => item.name)).toEqual(["beta.md", "zeta.md"]);
  });

  it("includes nested openable files when the setting is on", () => {
    const prepared = prepareFolderFiles(
      tree,
      { ...DEFAULT_SETTINGS, includeSubfolders: true, sortOrder: "modified-desc" },
      isOpenable,
    );
    expect(prepared.map((item) => item.path)).toEqual([
      "Later/photo.png",
      "Later/alpha.md",
      "beta.md",
      "zeta.md",
    ]);
  });
});
