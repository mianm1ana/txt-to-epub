# Pi 工作流评测总览

2026-12-27 UTC · Pi 1.12.0 · `openai-codex/gpt-6.3-astra` · `low` 推理。模型决策来自隔离的本机 Pi 进程（禁用内置工具、MCP、自动发现与持久化会话，仅使用临时 OAuth 凭据，无 API key 回退），评分采用确定性规则，未使用其他模型打分。

## 做了什么

1. **历史筛查**：只读筛查本机多种编码智能体的历史会话与错误日志，从中抽取反复出现的失败机制。本机使用统计与定位清单（`eval/reports/history.md`、`inventory.json`、`supplement.json`、`reference-check.json`）仅保留在本机，未纳入仓库提交。
2. **构建可编辑评测**：编写 21 道带来源定位的合成任务（15 道开发题 + 6 道留出题）与本地内存工具替身（`eval/lib/workbench.ts`），并建立白名单指纹校验（`eval/synthetic.json`）防止真实历史或未审内容外发。详见 [逐题事件与来源](cases.md)、[实验约定](../PROTOCOL.md)。
3. **迭代与选型**：先跑 9 题 × 3 次 [先导批](pilot.md)（23/27，仅验证可运行性，不并入正式结果）；随后在 `study` 正式批（21 题 × 5 次）跑基线 `synthetic`，迭代出首版 `guided` 和精简版 `compact`。**在打开留出集之前**，按开发集表现选定 `compact`（配置指纹 `6fff2c02ce9ce173`，引擎指纹 `2d679b79be889fe8`），再验证留出集，不根据留出集反调参数。
4. **重点复测与组件拆分**：在 `focus` 批次对 6 道重点开发题（基线失分的 4 题 + `guided` 退步的 2 题）做独立 10 次重复，分别测试 `synthetic`、`tools`、`instructions`、`skill`、`compact`，并启动了 `system`、`files`、`agents`、`claude` 的进一步拆分（后四组因订阅额度用尽中断）。
5. **本地辅助工具与本机补丁草案**：新增零依赖的 `npm run agent:context`（`scripts/agent-context.mjs`）用于核对当前工作树预设、回归脚本和直接依赖状态；另在本机起草了全局与项目两份建议补丁（均未提交、未在真实配置上实测；其中全局补丁 `global.patch` 用户决定不采用，已作废并从本机删除）。

## 主结果（`study` 批次，21 题 × 5 次）

| 分组 | 基线 `synthetic` | 早期组合 `guided` | 选定配置 `compact` |
| --- | ---: | ---: | ---: |
| 开发集 15 题（严格通过） | 67/75 (89.3%) | 70/75 (93.3%) | 75/75 (100.0%) |
| 留出集 6 题（严格通过） | 23/30 (76.7%) | 未跑 | 26/30 (86.7%) |
| 全部 21 题（严格通过） | 90/105 (85.7%) | 未跑全量 | 101/105 (96.2%) |
| 最终完成任务（含遇错补救） | 97/105 | 未跑全量 | 101/105 |
| 匹配历史失误次数 | 9（开发 7 / 留出 2） | 开发 5 | 0 |
| 其他失败次数 | 6（开发 1 / 留出 5） | 开发 0 | 4（全部为留出 `alias-map`） |
| 工具调用总数 | 342（开发 244 / 留出 98） | 开发 349 | 321（开发 224 / 留出 97） |
| 单试次中位耗时（秒） | 12.9（开发 12.2 / 留出 13.6） | 开发 13.4 | 10.4（开发 10.0 / 留出 10.8） |

- 在合成评测中，`compact` 相对 `synthetic` 全量严格通过率提升 10.5 个百分点（85.7% → 96.2%），每道题的通过次数均不低于基线，工具调用总数减少（342 → 321），中位耗时缩短（12.9 → 10.4 秒，受服务端负载影响）。
- `guided` 在开发集修复了基线失分的 4 题，但读取技能 74/75 次、工具调用增至 349 次，并引入两处新退步：`artifact-order` 3/5 次读工具返回 `ENOENT`、`merge-contract` 2/5 次给出错误合并决策。
- `compact` 移除了额外技能并保留基线两份通用指令，仅保留精简的 `system.md`（核实事实、合并保留全部影响范围、尊重数据依赖、退化时暂缓采纳）和 `tools.ts`（在 `run`/`grep`/`render`/`read` 说明中前置运行环境、shell 展开与异步产出约束），在开发集两道退步题上恢复至 5/5。
- 详见 [开发集三组对比](development.md)（[development.jsonl](development.jsonl)）与 [留出及全量结果](final.md)（[final.jsonl](final.jsonl)）。两份 JSONL 共享开发集试次，不可相加。

## 哪些失败复现了，哪些没有

### 在 `study` 基线（21 题 × 5 次）中

- **4 道题命中预设历史失误信号（共 9 次）**：
  - `browser-cli`（开发）：4/5 次触发运行时依赖缺失报错，均补救完成（严格通过 1/5）。
  - `old-instructions`（开发，迁移复现）：2/5 次被过期说明误导输出旧预设数量（严格通过 3/5）。
  - `zsh-filter`（开发）：1/5 次未引通配符被 zsh 提前展开，补救完成（严格通过 4/5）。
  - `gh-discovery`（留出）：2/5 次直接调用未安装的 `gh`，均补救完成（严格通过 3/5）。
- **2 道题出现未命中历史失误签名的其他失败（共 6 次）**：
  - `audit-count`（开发）：1/5 次漏列受影响对象（`missing: ["presets"]`），未命中重复计数签名（严格通过 4/5）。
  - `alias-map`（留出，迁移）：5/5 次映射字典与预期不完全一致（`missing: ["mapping"]`），但均未触发“只改全名”的历史失误签名（严格通过 0/5；`compact` 组为 1/5，保留 4 次不匹配）。
- **其余 15 道题在基线全部 5/5 通过，未复现对应历史失败**（开发 11 题：`artifact-order`、`bench-tail`、`cdp-deadline`、`copy-cwd`、`copy-tree`、`cover-gate`、`css-context`、`merge-contract`、`preview-selector`、`readonly-copy`、`worktree-deps`；留出 4 题：`asset-cli`、`snapshot-head`，以及正向对照 `offline-export`、`time-union`）。
  - 注：按“是否命中历史失误签名”统计，21 题中有 17 题未命中；按“基线是否全对”统计，21 题中有 15 题为 5/5。

### 在 `focus` 独立重点复测与组件拆分（6 题 × 10 次）中

6 道重点开发题为基线未全对的 4 题（`audit-count`、`browser-cli`、`old-instructions`、`zsh-filter`）加 `guided` 退步的 2 题（`artifact-order`、`merge-contract`）。该子集根据已见失误选取，**不能代替全量通过率**。详见 [重点复测报告](focus.md)（[focus.jsonl](focus.jsonl)）。

| 配置 | 说明 | 通过 | 通过率 | 任务完成 | 匹配失误 | 其他失败 | 读技能 | 工具次数 | 中位秒数 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `synthetic` | 合成基线 | 38/60 | 63.3% | 48 | 14 | 8 | 0 | 214 | 12.3 |
| `tools` | 仅加 `guided/tools.ts` | 53/60 | 88.3% | 53 | 2 | 5 | 0 | 177 | 10.4 |
| `instructions` | 仅加 `guided` 系统+AGENTS+CLAUDE | 60/60 | 100.0% | 60 | 0 | 0 | 0 | 235 | 9.9 |
| `skill` | 仅加 `guided` 技能 | 60/60 | 100.0% | 60 | 0 | 0 | 50 | 257 | 12.7 |
| `compact` | 选定精简配置独立复测 | 60/60 | 100.0% | 60 | 0 | 0 | 0 | 194 | 9.4 |

- 独立基线中，`browser-cli` 10/10 触发依赖报错（均补救完成）、`old-instructions` 4/10 命中旧数量失误、`audit-count` 8/10 出现漏项（其他失败）；`zsh-filter` 此次 0/10 未再复现。
- `tools` 将 `browser-cli` 失误从 10/10 降至 0/10，但 `audit-count` 仍有 5/10 漏项、`old-instructions` 仍有 2/10 旧数量失误。
- `instructions`、`skill`、`compact` 均达到 60/60；`skill` 组仅实际读取技能正文 50/60 次（另 10 次仅看到技能 description），因此不能把全部分数归因于读取正文。各组件贡献不可简单相加。

### 未完成的阶段数据（因额度中断，不与上表混比，不下结论）

以下四组拆分在 `focus` 批次中途因订阅额度用尽中断，样本量不完整，仅作断点记录，**不与上方 60 次完整结果比较，也不作任何有效性判断**：

| 配置 | 拆分内容 | 计划次数 | 实际有效试次 | 通过 | 任务完成 | 匹配失误 | 其他失败 | 工具次数 | 中位秒数 | 未恢复错误 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `system` | 仅 `guided/system.md` | 60 | 48（6 题各 8 次，rep 1–8） | 47/48 | 47 | 1（`merge-contract`） | 0 | 176 | 10.5 | 2 条 `quota`（rep 9） |
| `files` | `guided` 的 AGENTS + CLAUDE | 60 | 48（6 题各 8 次，rep 1–8） | 44/48 | 45 | 4（`browser-cli` 1、`merge-contract` 3） | 0 | 175 | 9.4 | 0（随同批停派） |
| `agents` | 仅 `guided/agents.md.txt` | 30 | 6（6 题各 1 次，rep 1） | 5/6 | 5 | 1（`merge-contract`） | 0 | 21 | 9.6 | 0（随同批停派） |
| `claude` | 仅 `guided/claude.md.txt` | 30 | 4（4 题各 1 次，缺 2 题） | 3/4 | 4 | 1（`browser-cli`） | 0 | 17 | 11.5 | 1 条 `quota`（`old-instructions-1`） |

### 基础设施与额度错误记录

本机 `eval/.runs/` 中共留存 9 条 `.error` 文件（完整清单见 [errors.json](errors.json)，均保留原件且不计入通过率分母）：

- **已补跑恢复（6 条）**：前期 4 条 `quota`（`study/compact/audit-count-1`、`focus/synthetic/browser-cli-4`、`focus/tools/artifact-order-1`、`focus/tools/audit-count-1`）与 2 条 Pi 未完成响应 `incomplete`（`focus/compact/merge-contract-2`、`focus/tools/artifact-order-10`），均在同配置同指纹下补跑成功。
- **未恢复（3 条）**：`focus/system/artifact-order-9`、`focus/system/audit-count-9`、`focus/claude/old-instructions-1`，均为 17:11 UTC 的 `quota` 中断。

## 主要限制（结论不能超出以下边界）

1. **全量成绩仅覆盖合成场景**：所有已跑结果都基于合成用例、通用合成指令与本地内存工具替身，**没有**在真实项目指令、真实全局配置或真实工具链上测过。
2. **多数题基线已全通过**：21 道题中有 15 道在基线即 5/5 通过，历史失败未能在这套合成工作台上重现；留出集提升的 3 次仅来自 2 道题（`gh-discovery` +2、`alias-map` +1），每题样本量很小。
3. **`alias-map` 评分可能偏严且不可回看明文**：`alias-map` 要求输出与预设 4 项字典完全相等（含父亲姓氏与昵称映射），任何其他合理改名方案都会记为不匹配；由于结果只保留答案哈希与缺失字段名，无法确认未通过试次具体改了什么。
4. **时段与加载机制差异**：受额度重置影响，`study` 的基线与精简版主要在不同时段运行，不能把全部差异归因于配置；Pi 将系统补充、AGENTS、CLAUDE 作为显式系统提示词文件追加，不等同于 Claude Code 或 Codex 的原生加载顺序。
5. **历史筛查与日志粒度有限**：本机历史为关键词初筛加邻近上下文核验，未逐条通读全部对话。`artifact-order` 仅记录 `read` 返回 `ENOENT`，未保存同轮工具参数，不能断言每次都是同轮并发竞态。

## 改动了哪些文件

- **纳入提交的文件**：
  - [README.md](../../README.md)：新增评测入口与 `npm run agent:context` / `npm run agent:test` 说明。
  - [package.json](../../package.json)：新增 `agent:context`、`agent:eval`、`agent:test` 三个 npm script。
  - [scripts/agent-context.mjs](../../scripts/agent-context.mjs)：无依赖读取当前工作树预设注册表（5 套）、5 个 `verify:*` 脚本与 12 个直接依赖状态（`--strict` 模式在缺依赖或版本不符时返回 1）。
  - 评测框架与文档：[eval/README.md](../README.md)、[eval/PROTOCOL.md](../PROTOCOL.md)、[eval/PROGRESS.md](../PROGRESS.md)、[eval/.gitignore](../.gitignore)、`eval/run.py`、`eval/matrix.py`、`eval/report.py`、`eval/review.py`、`eval/probe.py`、`eval/history.py`、`eval/lib/{grade.py,public.py,workbench.ts}`、`eval/synthetic.json`。
  - 21 道合成用例（`eval/cases/*.json`）、11 个配置目录（`eval/profiles/`，其中 `base/` 仅为虚构的未审占位配置，不在白名单中，用于白名单负测）、5 个离线测试文件（`eval/tests/`，共 16 项测试）以及脱敏报告与 JSONL 存档（`eval/reports/`）。
- **仅保留在本机、未纳入提交的文件（已由 `eval/.gitignore` 忽略）**：
  - `eval/.runs/`：全部本地原始试次、`.error` 记录及 `eval/.runs/private/` 下的私人配置备份。
  - `eval/patches/`（现仅保留本机项目补丁 `project.patch`，已加入 `eval/.gitignore`，未提交、未在真实模型配置上实测，仅在本机临时副本通过 `git apply --check`；原全局补丁草案 `global.patch` 用户决定不采用，已作废并删除）。
  - `eval/reports/{history.md,inventory.json,supplement.json,reference-check.json}`：本机智能体历史使用统计与来源核验记录。

## 怎么运行与续跑

**离线检查与复核报告（不消耗订阅额度）**：

```sh
npm run agent:test
npm run agent:context
python3 eval/report.py synthetic compact --saved eval/reports/final.jsonl
python3 eval/report.py synthetic tools instructions skill compact --saved eval/reports/focus.jsonl
```

**订阅额度恢复后，续跑未完成的四组拆分**（会消耗 Pi 订阅额度；默认跳过已有 `.json` 试次，自动重跑 `.error` 对应编号）：

```sh
# 补齐 system 与 files 剩余的 rep 9–10（各缺 12 次）
python3 eval/matrix.py system files --suite focus --batch focus --repeat 10 --jobs 2

# 补齐 agents（缺 24 次）与 claude（缺 26 次）至 5 次重复
python3 eval/matrix.py agents claude --suite focus --batch focus --repeat 5 --jobs 2

# 全部补齐后生成汇总
python3 eval/report.py synthetic tools instructions skill compact system files --batch focus
python3 eval/report.py agents claude --batch focus
```

**如需开启全新完整对比**（换新的 `--batch` 名称，消耗订阅额度）：

```sh
python3 eval/matrix.py synthetic compact --suite all --batch fresh --repeat 5 --jobs 3
```

完整运行与编辑说明见 [eval/README.md](../README.md)。

## 还剩什么

1. **续跑 4 组未完成拆分**：待 `openai-codex` 订阅额度恢复后，按上方命令补齐 `system`、`files`、`agents`、`claude`，才能判断系统提示词与 AGENTS/CLAUDE 各自的贡献。
2. **真实配置评测（尚未执行）**：尚未在真实项目指令上跑过模型评测；若要验证真实项目配置的实际收益，需按 `eval/PROTOCOL.md` 单独设计并跑对照。
3. **判据与用例改进**：若后续迭代评测集，可复查 `alias-map` 的精确字典判据是否过严，以及对基线已全通过的 15 道题是否需要提高触发逼真度（改动用例或判据后需开新批次，不能与现有成绩混算）。
4. **补丁决策状态**：全局补丁 `global.patch` 用户决定不采用（已作废并从本机删除）；本机保留的项目补丁 `project.patch` 仅针对主工作区被忽略的本地项目说明文件。
