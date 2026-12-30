# 豆包 CLI × Magpie · macOS 单账号版

让 Magpie 通过 ACP 调用已经登录的本机豆包 CLI。模型由豆包账号提供，无需另填火山引擎 API Key。可用模型、额度和计费以豆包账号为准。

本项目基于 [zheng0625/magpie-doubao-acp](https://github.com/zheng0625/magpie-doubao-acp/tree/778e03a3452ae9718a1d2054c6c8e13362a2cf2e)，沿用 MIT 许可证。上游实现了 ACP 通信、会话续接、工具进度和 Chat Completions / Responses 适配。本分支针对 Apple Silicon Mac，复用本机 CLI，移除了插件内扫码、退出和安装运行时的流程，并取消需要人工批准的工具请求。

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

- CLI 使用默认权限模式。插件对 ACP 的 `session/request_permission` 返回取消。CLI 仍能执行无需审批的操作，请只接收可信客户端的请求。
- 发送的对话内容会交给豆包处理。登录凭据交由 CLI 保管，Magpie 可显示账号标识。插件按工作目录保存会话映射，默认配置下通常在 `~/.config/magpie/doubao-acp/`。
- 默认不转发完整系统提示，可能携带工作目录信息。子进程按上游实现直连网络，依赖代理的环境可能无法使用。
- 切换账号前请结束旧会话，切换后重启 Magpie 并重新登录供应商。没有多账号轮换功能。

## 验证

`npm test` 运行离线测试，覆盖权限、单账号入口、提示处理、Responses 和工具记录。真实请求测试需另行执行。

原作者及许可条款见 [LICENSE](LICENSE)。
