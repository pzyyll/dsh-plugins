# dsh-my-preset

[English](README.md) | 中文

这个 bundle 没有声明任何代理预设。`scripts/sync-presets.ts` 里的名单是空的，所以 `presets/` 里没有 patch 文件。

## 安装

```sh
dsh plugin --profile <profile> add ./packages/dsh-my-preset
```

安装后不会增加任何预设声明。会话继续使用内置预设。

## 文件

| 文件                      | 作用                                                         |
| ------------------------- | ------------------------------------------------------------ |
| `package.json`            | bundle 清单。`dsh.bundle.patch` 为空。                       |
| `scripts/sync-presets.ts` | 按 `PRESETS` 中的每一项，从已安装的 DSH 重新生成 patch 文件。 |

## 添加预设

把一条 spec 加进 `PRESETS`，然后重新生成：

```sh
mise run sync-presets
```

脚本会复制一个内置 DSH 预设，把配置的插件行换成 Exa MCP 客户端，并重写声明身份。把生成的文件加进 `files` 和 `dsh.bundle.patch`。

- `node scripts/sync-presets.ts <source>` 只重新生成一个 preset。
- `node scripts/sync-presets.ts --check` 只报告过期文件并以 1 退出，不写盘。
- `node scripts/sync-presets.ts --source <path>` 在装了多个 DSH 时指定来源（`app.asar`、它的 `resources` 目录、`dsh-web-app` 包目录，或直接放有 preset 文件的目录）。

不要手改 `presets/*.patch.yml`：下一次同步会覆盖它。
