# 豆包 CLI × Magpie · macOS 单账号版

让 Magpie 通过 ACP 调用已经登录的本机豆包 CLI。模型由豆包账号提供，无需另填火山引擎 API Key。可用模型、额度和计费以豆包账号为准。

本项目基于 [zheng0625/magpie-doubao-acp](https://github.com/zheng0625/magpie-doubao-acp/tree/778e03a3452ae9718a1d2054c6c8e13362a2cf2e)，沿用 MIT 许可证。上游实现了 ACP 通信、会话续接、工具进度和 Chat Completions / Responses 适配。本分支针对 Apple Silicon Mac，复用本机 CLI，移除了插件内扫码、退出和安装运行时的流程，并恢复了自动批准工具请求的行为。

> **0.3.0 默认自动批准**。豆包可以在当前用户权限内执行命令、读写文件，无需逐次确认。仅向可信客户端开放此供应商。

## 使用条件

- macOS 上已安装 Magpie，Node.js 22 或更高版本位于 `/opt/homebrew/bin/node`。
- 通过 npm 安装的豆包 CLI 位于 `/opt/homebrew/bin/doubao`，支持 `doubao acp serve`。在终端执行 `doubao login` 完成登录。
- 每个 macOS 用户使用一个豆包账号。同名上游插件与本分支共用供应商 ID `doubao-acp`，请勿同时启用。

## 安装

先检查本机路径和登录状态，再从 GitHub 安装。

```sh
/opt/homebrew/bin/node --version
/opt/homebrew/bin/doubao auth status
MAGPIE=/Applications/Magpie.app/Contents/MacOS/magpie
"$MAGPIE" plugin add github:Guyungy/magpie-doubao-acp
"$MAGPIE" plugin login doubao-acp --no-open
"$MAGPIE" provider models doubao-acp
```

在 Magpie 的供应商列表中找到「豆包 CLI · ACP」，为需要使用它的客户端选择模型。模型 ID 会随账号变化，请以查询结果为准。若列表中 Auto 的 ID 为 9，可运行以下命令发起一次真实请求，可能消耗账号额度。

```sh
"$MAGPIE" provider test doubao-acp 9
```

## 权限与数据

- 默认传入 `bypass_permissions`。若 CLI 仍请求权限，优先选择「始终允许」，其次选择「允许一次」，缺少允许选项时取消。
- 若要恢复 0.2.0 的行为，请在启动 Magpie 的进程环境中设置 `DOUBAO_ACP_PERMISSION=default` 并重启。此时插件会取消需要审批的请求。
- 发送的对话内容会交给豆包处理。登录凭据交由 CLI 保管，Magpie 可显示账号标识。插件按工作目录保存会话映射，默认配置下通常在 `~/.config/magpie/doubao-acp/`。
- 默认不转发完整系统提示，可能携带工作目录信息。子进程按上游实现直连网络，依赖代理的环境可能无法使用。
- 切换账号前请结束旧会话，切换后重启 Magpie 并重新登录供应商。没有多账号轮换功能。

## 文件写入实测

**豆包通过 Magpie 在本机创建了文件，全程无需人工确认。** 测试环境为 Apple Silicon Mac、Magpie 0.1.8045、豆包 CLI 2.42.1 和插件 0.3.0。

测试脚本先创建空目录，确认 `proof.txt` 不存在，再通过 Magpie 的 `POST /v1/chat/completions` 流式接口，请豆包将一行随机 ASCII 文本和一个换行符写入该文件。

| 检查项 | 实测结果 |
| --- | --- |
| 模型 | `doubao-acp/9`（Auto） |
| CLI 权限模式 | `bypass_permissions` |
| 网关响应 | HTTP 200，单次端到端耗时 16.2 秒 |
| 文件校验 | 豆包执行命令检查文件，测试脚本独立读取并逐字节比对，35 字节全部匹配 |

本次实测验证了默认模式下可以无人值守写入文件。没有记录到单独的 ACP 审批请求，因此「始终允许」和「允许一次」的选择逻辑由离线测试另行验证。

## 离线测试

`npm test` 运行离线测试，覆盖权限、单账号入口、提示处理、Responses 和工具记录。真实请求测试需另行执行。

原作者及许可条款见 [LICENSE](LICENSE)。
