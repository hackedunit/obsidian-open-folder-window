# Open Folder Window

Open every file in a folder as tabs in one new window.

Right-click a folder in the file explorer and choose **Open all files in new window**. The plugin opens one popout window and puts each openable file from that folder in a tab.

This plugin is desktop only. The menu item is hidden on mobile.

## Features

- Opens one popout window and places every openable file from the chosen folder in a tab.
- Skips files Obsidian cannot open.
- By default, opens only the files in the chosen folder, not nested folders.
- Asks for confirmation when the file count is above the threshold.
- Shows a notice and opens nothing when the folder has no openable files.
- Can show a folder browser on the left side of the popout. The browser shows the opened folder as the root, including nested folders, even when **Include subfolders** is off.
- Clicking a file in the browser opens it in that same window, or reuses the tab if the file is already open there.
- The browser updates when files are created, renamed, moved, or deleted.
- Right-click a file or subfolder in the browser to open the native file menu.

The plugin does not use the network, and it does not send vault contents anywhere.

## Install

### Manual install

1. Download `main.js`, `manifest.json`, and `styles.css` from a release, or build them from this repository.
2. Create the folder `<vault>/.obsidian/plugins/open-folder-window/`.
3. Copy `main.js`, `manifest.json`, and `styles.css` into that folder.
4. In Obsidian, open Settings, then Community plugins, and enable **Open Folder Window**.

### Community plugins

After the plugin is accepted into the community directory, install it from Settings, then Community plugins, then Browse.

## Settings

- **Include subfolders**: off by default. Turn it on to open files in nested folders too. This setting does not limit the folder browser, which always shows the full subtree.
- **Confirmation threshold**: default 20. The plugin asks before opening when the openable file count is greater than this number.
- **Show folder browser**: on by default. Turn it off to open the popout with tabs only.
- **Highlight tab when opening from browser**: on by default. Turn it off to open the file from the browser, keep focus in the browser, and show the active file tab with a neutral background and normal text. The change applies to open popouts immediately.
- **Sort order**: name A to Z, name Z to A, or modified newest first. Name sorts are natural and case-insensitive. The same order is used for the tabs and for files in the browser.

## Compatibility

- Desktop only. This plugin needs Obsidian 1.7.2 or later. Popout windows themselves need Obsidian 0.15.4 or later.
- Mobile does not show the menu item.

## Known limits

- Files Obsidian cannot open are skipped when tabs are opened. The folder browser still lists them, and clicking one shows a notice.
- Very large folders can take a moment while each tab opens.
- The folder browser does not support drag and drop or multi-select.
- Collapse state in the browser lasts for that window session only.

## Development

```sh
pnpm install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

`pnpm release` writes `dist/open-folder-window/` and a release zip.

## Attribution

The build setup (`esbuild.config.mjs`, `manifest.json`, `versions.json`, and `version-bump.mjs`) follows the official Obsidian sample plugin.

The sample plugin is Copyright (C) 2020-2026 Dynalist Inc. and is licensed under the 0BSD license:

```
Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## License

MIT. Copyright (c) 2026 Tinu Cleatus. See `LICENSE`.
