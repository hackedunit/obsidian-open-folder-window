# Contributing

Bug reports and pull requests are welcome.

## Setup

```sh
pnpm install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

## Guidelines

- Keep the plugin desktop only unless popout windows become available on mobile.
- Use Obsidian APIs and CSS variables. Do not add a custom theme.
- Do not add network calls, telemetry, or default hotkeys.
- Use sentence case for user interface text.
- Add or update unit tests when logic changes.
- Do not commit `main.js`, `data.json`, or vault files.

## Releases

Update `manifest.json` and `versions.json`, then push a tag that matches the manifest version, for example `0.2.0`. The release workflow builds `main.js` and attaches `main.js`, `manifest.json`, and `styles.css` to a draft GitHub release.
