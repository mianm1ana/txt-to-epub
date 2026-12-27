# 用 Pi 重放智能体工作流

运行环境为 Python 3.9+、Node 20+、已登录 openai-codex 订阅的 Pi。实测 Pi 1.12.0、Node 24。离线检查不需要登录，也不需要安装 Python 包。

## 先看现有结果

评测总览见 [reports/README.md](reports/README.md)。以下命令在仓库根目录执行，读取报告和跑单元测试不消耗订阅：

```sh
npm run agent:test
npm run agent:context
python3 eval/report.py synthetic --saved eval/reports/baseline-dev.jsonl
python3 eval/report.py synthetic compact --saved eval/reports/final.jsonl
python3 eval/run.py --list
```

`agent:context` 从当前工作树读预设注册表、可用回归脚本与本地直接依赖版本，不运行安装、构建或网络请求。加 `-- --strict` 可在直接依赖缺失或锁文件版本不匹配时返回 1。它不验证传递依赖、全局工具或浏览器是否能启动。

## 运行真实 Pi

以下命令会消耗 Pi 订阅额度。默认自动跳过同一批次下已完成的重复编号。要获得全新的观测，换一个 batch 名。

```sh
npm run agent:eval -- --batch local --repeat 3 --jobs 2
python3 eval/run.py browser-cli --batch single --repeat 5 --jobs 2
python3 eval/matrix.py synthetic guided --suite dev --batch comparison --jobs 3 --repeat 5
python3 eval/report.py synthetic guided --batch comparison --split dev
```

- `--split dev` 只跑开发题。选定方案后，再用 `--split holdout` 或 matrix 的 `--suite holdout`。重复数是每题累计目标。脚本不切换供应商或使用环境中的 API key。
- 每个试次使用新临时目录、空 HOME 和只含 openai-codex 的临时 OAuth 凭据。临时认证文件权限 0600，不携带刷新令牌。凭据临近过期时停止。通过 Pi 正常登录后可续跑。
- Pi 自带系统提示词保留。将系统补充、AGENTS、CLAUDE、可选项目指令作为独立文件显式追加，禁用环境自动发现。技能通过 `--skill` 暴露，实际读取次数单独记录。两种指令在这里共同进入 Pi 上下文，不代表 Claude Code 或 Codex 原生加载顺序。
- Pi 禁用内置工具、扩展发现、MCP、会话保存。工作台扩展只处理内存数据，模型给出的路径始终是 Map 的键。替身不会执行命令、连接远端、运行模型写入的代码或修改主目录。真实联网仅用于 Pi 模型请求。
- 本地结果在 `.runs/<batch>/<profile>/`，逐次原子写入。出现额度、限流、超时或 CLI 故障时停止派发，已在运行的试次可收尾。检查 `.error` 后用同一命令续跑。成功记录优先于之前的错误标记。未跑完的批次查看阶段统计时给 `report.py` 加 `--partial`（仅汇总已有配对样本，不代表完整结论）。
- 结果仅保存工具名、失误与缺项、用时、用量和指纹，不保留完整模型文本。通过率与任务完成率口径见 [PROTOCOL.md](PROTOCOL.md)。临时目录在正常退出或单次超时时清理，强制杀死整个父进程方式可能留下临时目录。

## 修改与复查

1. 复制 `cases/` 中相近的 JSON，保持文件名与 id 相同。sources、history、fidelity、split、grade 仅供本地评审。prompt 与 workspace 为合成输入，project 决定是否加载项目指令。
2. 每个任务确定可观察的结果。answer 对字段逐项比较，列表忽略顺序。evidence 要求指定工具有匹配结果，errors 识别已知失误，wrong 枚举错误决策。files 验证整个虚拟文件集。新行为要有正、反两个离线测试。
3. 复制 `profiles/` 下的配置。工具策略只提供说明，不替换执行结果。所有脚本和扩展都应作为受信任的本地代码审查，不能从历史中直接拷贝可执行指令。
4. 用 `python3 eval/review.py --case browser-cli` 或 `--profile guided` 查看待审的合成内容及指纹。确认后手动更新 `synthetic.json` 中对应的 SHA-256。未审占位配置 `profiles/base` 不在发送白名单。不能用这个流程跳过对敏感信息或外发权限的检查。
5. `python3 eval/history.py` 只读扫描本机有权限的历史，打印聚合信号。`--refs` 核验本地来源的会话前缀和行号范围，T3 引用需按线程后缀和 position 单独核对。索引、日志及工具命中数会重复，不能当作独立失败次数。

评测不启动常驻服务。macOS 下可在长命令前加 `caffeinate -i`，进程结束即释放。
