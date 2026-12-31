import { describe, expect, it } from "vitest";
import { browserFileLabel } from "../src/logic/browser-file-label";

describe("browserFileLabel", () => {
  it("hides the Markdown extension", () => {
    expect(browserFileLabel("alpha.md", "md")).toEqual({
      title: "alpha",
      tag: null,
    });
    expect(browserFileLabel("Note.MD", "MD")).toEqual({
      title: "Note",
      tag: null,
    });
  });

  it("shows other extensions as a tag and keeps the basename", () => {
    expect(browserFileLabel("photo.png", "png")).toEqual({
      title: "photo",
      tag: "png",
    });
    expect(browserFileLabel("skip.zip", "zip")).toEqual({
      title: "skip",
      tag: "zip",
    });
    expect(browserFileLabel("board.canvas", "canvas")).toEqual({
      title: "board",
      tag: "canvas",
    });
  });

  it("keeps the full name when there is no extension", () => {
    expect(browserFileLabel("README", "")).toEqual({
      title: "README",
      tag: null,
    });
  });
});
