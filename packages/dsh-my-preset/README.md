# dsh-my-preset

English | [中文](README.zh-CN.md)

This bundle declares no agent presets. The roster in `scripts/sync-presets.ts` is empty, so `presets/` contains no patch files.

## Install

```sh
dsh plugin --profile <profile> add ./packages/dsh-my-preset
```

Installing it adds no preset declarations. Sessions keep the built-in presets.

## Files

| File                      | Role                                                                              |
| ------------------------- | --------------------------------------------------------------------------------- |
| `package.json`            | Bundle manifest. `dsh.bundle.patch` is empty.                                     |
| `scripts/sync-presets.ts` | Regenerates `presets/*.patch.yml` from the installed DSH for each `PRESETS` entry. |

## Add a preset

Add a spec to `PRESETS`, then regenerate:

```sh
mise run sync-presets
```

The script copies one shipped DSH preset, replaces its configured plugin row with the Exa MCP client, and rewrites the declaration identity. Add the generated file to `files` and `dsh.bundle.patch`.

- `node scripts/sync-presets.ts <source>` regenerates one preset.
- `node scripts/sync-presets.ts --check` reports stale files and exits 1 without writing.
- `node scripts/sync-presets.ts --source <path>` reads a specific DSH install (an `app.asar`, its `resources` directory, a `dsh-web-app` package, or a directory holding the preset files) when several are installed.

Do not edit `presets/*.patch.yml` by hand: the next sync overwrites it.
