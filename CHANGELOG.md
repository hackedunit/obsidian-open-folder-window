# Changelog

## 0.2.2

- Raises the minimum Obsidian version to 1.16.0.
- Uses plain `instanceof` for DOM checks. Obsidian 1.16.0 makes `instanceof` work across windows and deprecates `instanceOf`.
- Keeps declarative settings definitions and removes the settings tab fallback that only existed for Obsidian versions below 1.13.0.
- Pins `eslint-plugin-obsidianmd` 0.5.0, the last release that reports the 1.13 settings API against an older `minAppVersion`.

## 0.2.1

- Raises the minimum Obsidian version to 1.7.2, which is the version required by `Workspace.revealLeaf`.
- Uses cross-window `instanceOf` checks in popout windows.
- Adds declarative settings definitions so the settings appear in Obsidian settings search on 1.13.0 and later. The previous settings tab remains for earlier versions.
- Stops reading the deprecated `activeLeaf` field. The folder browser still highlights the active file in its own window.
- Removes `!important` from the neutral active-tab styles and keeps those rules more specific than ordinary theme and snippet selectors.
- Adds the official Obsidian ESLint plugin to local lint and CI.

## 0.2.0

- Adds a folder browser on the left side of the popout window.
- The browser shows the opened folder as the root, with collapsible subfolders.
- Clicking a file opens it as a tab in the same window, or focuses the tab if it is already open.
- The browser follows vault creates, renames, moves, and deletes.
- Right-click in the browser opens Obsidian's native file menu.
- New setting: Show folder browser, on by default.
- The folder browser opens at a sidebar width of about 260px and stays resizable.
- Markdown files hide the `.md` extension. Other files show a native extension tag.
- The folder browser hides its tab strip and shows a compact folder header with collapse all.
- The browser keeps an empty top strip the same height as the file tab row, so the popout can still be dragged from the left. On macOS hidden frame, that strip leaves room for the traffic lights.
- Files opened from the browser stay in the file tab group.
- New setting: Highlight tab when opening from browser, on by default. Turn it off to open the file, keep focus in the browser, and show the active file tab with a neutral background. The change applies to open popouts immediately.
- Public repository docs and GitHub Actions for checks and tagged releases.

## 0.1.0

- First release. Right-click a folder to open its files as tabs in one new window.
- Settings for nested folders, confirmation threshold, and sort order.
