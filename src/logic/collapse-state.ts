/** Collapse state lives for one browser view session only. */
export class CollapseState {
  private readonly collapsed = new Set<string>();

  isCollapsed(path: string): boolean {
    return this.collapsed.has(path);
  }

  setCollapsed(path: string, collapsed: boolean): void {
    if (collapsed) {
      this.collapsed.add(path);
      return;
    }
    this.collapsed.delete(path);
  }

  toggle(path: string): void {
    this.setCollapsed(path, !this.isCollapsed(path));
  }

  collapseAll(paths: readonly string[]): void {
    for (const path of paths) {
      this.collapsed.add(path);
    }
  }

  snapshot(): ReadonlySet<string> {
    return this.collapsed;
  }

  rename(oldPath: string, newPath: string): void {
    const next = new Set<string>();
    for (const path of this.collapsed) {
      if (path === oldPath) {
        next.add(newPath);
        continue;
      }
      if (path.startsWith(`${oldPath}/`)) {
        next.add(`${newPath}${path.slice(oldPath.length)}`);
        continue;
      }
      next.add(path);
    }
    this.collapsed.clear();
    for (const path of next) {
      this.collapsed.add(path);
    }
  }

  remove(path: string): void {
    for (const current of [...this.collapsed]) {
      if (current === path || current.startsWith(`${path}/`)) {
        this.collapsed.delete(current);
      }
    }
  }
}
