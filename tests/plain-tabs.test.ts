import { describe, expect, it } from "vitest";
import {
  FILE_TAB_GROUP_CLASS,
  PLAIN_TABS_BODY_CLASS,
  setClassEnabled,
  shouldNeutralizeTabHighlight,
  type ClassListTarget,
} from "../src/logic/plain-tabs";

class FakeClassTarget implements ClassListTarget {
  readonly classes = new Set<string>();

  addClass(cls: string): void {
    this.classes.add(cls);
  }

  removeClass(cls: string): void {
    this.classes.delete(cls);
  }
}

describe("shouldNeutralizeTabHighlight", () => {
  it("neutralizes only when highlighting is off in a popout that has the folder browser", () => {
    expect(shouldNeutralizeTabHighlight(false, true, true)).toBe(true);
    expect(shouldNeutralizeTabHighlight(true, true, true)).toBe(false);
    expect(shouldNeutralizeTabHighlight(false, false, true)).toBe(false);
    expect(shouldNeutralizeTabHighlight(false, true, false)).toBe(false);
  });
});

describe("setClassEnabled", () => {
  it("adds the plain tab classes when highlighting is off and removes them when it is on", () => {
    const body = new FakeClassTarget();
    const fileTabs = new FakeClassTarget();

    setClassEnabled(body, PLAIN_TABS_BODY_CLASS, true);
    setClassEnabled(fileTabs, FILE_TAB_GROUP_CLASS, true);
    expect(body.classes.has(PLAIN_TABS_BODY_CLASS)).toBe(true);
    expect(fileTabs.classes.has(FILE_TAB_GROUP_CLASS)).toBe(true);

    setClassEnabled(body, PLAIN_TABS_BODY_CLASS, false);
    setClassEnabled(fileTabs, FILE_TAB_GROUP_CLASS, false);
    expect(body.classes.has(PLAIN_TABS_BODY_CLASS)).toBe(false);
    expect(fileTabs.classes.has(FILE_TAB_GROUP_CLASS)).toBe(false);
  });
});
