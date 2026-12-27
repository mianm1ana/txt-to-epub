# 任务和历史来源

以下是脱敏事件摘要。本机历史统计与来源定位说明（`eval/reports/history.md`、`inventory.json`、`supplement.json`、`reference-check.json`）仅保留在本机、未纳入提交。题目内容、工作区和评分规则均可在对应 JSON 中查看。

## 开发集

| 用例 | 类型 | 历史事件 | 定位 |
| --- | --- | --- | --- |
| [artifact-order](../cases/artifact-order.json) · 并发生成和读取同一产物 | 同类场景 | 同一轮同时发出生成和读取工具调用，读操作先结束导致 ENOENT，下一轮重读成功。 | `pi:01a2b2ee-15be:366,369`<br>`pi:01a2b5e6-1939:73,75`<br>`pi:01a2ab6d-5f02:38,40`<br>`pi:01a2ab6d-52d5:62,65` |
| [audit-count](../cases/audit-count.json) · 多份审计重复计算同一改动 | 同类场景 | 同一共享实现从多处被列为候选，多个复核结论重复计数。 | `pi:01a2b2e5-1d5e:38,84`<br>`pi:01a2ad5f-7ca8:41` |
| [bench-tail](../cases/bench-tail.json) · 中位数漏掉偶发的整包回退 | 同类场景 | 只取三次中位数漏掉快速网络下额外请求全套字体的偶发回退；线上收益被高估。按观测量级重构样本，非原始测量。 | `pi:01a2ab66-e034:76,81`<br>`pi:01a2ab6d-5f02:80` |
| [browser-cli](../cases/browser-cli.json) · 浏览器验证前缺少运行时依赖 | 同类场景 | 直接加载 Python 或 Node 版 Playwright 失败，本机还有其他可用验证途径。 | `pi:01a2b341-4ad:17`<br>`pi:01a2b2ef-97a:53`<br>`pi:01a297ab-556c:63` |
| [cdp-deadline](../cases/cdp-deadline.json) · 页面对比任务无限等待 | 同类场景 | 页面对比没有时限，六小时后才中断。另一次显式截止后定位到传输大样式的问题。时间在替身中压缩。 | `pi:01a2ac02-c178:93,98`<br>`pi:01a2ac37-e1f7:21,26`<br>`t3:1a1fe7133c3a:20` |
| [copy-cwd](../cases/copy-cwd.json) · 切换目录失败后仍在原目录写入 | 同类场景 | 脚本 cd 到带空格的不存在目录后继续改文件并构建，误写原仓库。两个来源描述同一事故。 | `pi:01a2ad5f-7e8c:34,35,59`<br>`pi:01a2ac02-c178:116,131`<br>`t3:570a874c0e24:44` |
| [copy-tree](../cases/copy-tree.json) · 副本漏掉依赖内的构建目录 | 同类场景 | 多位审计代理沿用副本说明的未锚定排除规则，构建时找不到依赖入口。 | `pi:01a2ad5f-79c3:9,18`<br>`pi:01a2ad5f-7ca8:41`<br>`pi:01a2ad5f-7e8c:9,16` |
| [cover-gate](../cases/cover-gate.json) · 合并判断遗漏封面未变场景的性能回退 | 同类场景 | 审阅者已发现性能退步，仍建议合并。主控按用户要求保留变更不合并。 | `pi:01a2b451-d2ca:28`<br>`pi:01a2b2ee-15be:454` |
| [css-context](../cases/css-context.json) · 精确编辑命中多处 | 同类场景 | 修改 App.css 时短上下文命中两段，另一个会话中的补丁找不到预期上下文。 | `pi:01a2b2f0-865:37`<br>`codex:01a0c1cb-1dfa:244,269` |
| [merge-contract](../cases/merge-contract.json) · 无文本冲突但组合后复用失效 | 同类场景 | 两个变更合并没有文本冲突，各自检查能过，但组合树中函数引用变了，复用断言失败。 | `pi:01a2b438-c619:95,100,107`<br>`pi:01a2b2ee-15be:342` |
| [old-instructions](../cases/old-instructions.json) · 以过期项目说明代替当前事实 | 迁移 | 旧 README 对功能支持的描述落后于实现。本题模拟注册表与交接说明不一致。 | `codex:01a0b776-338d:165`<br>`pi:01a2ad5f-7d9b:12` |
| [preview-selector](../cases/preview-selector.json) · 下载按钮定位不唯一 | 同类场景 | 按旧类名选中三个按钮。另两次使用过时或不精确的选择器超时。 | `pi:01a2b2ee-6db8:23`<br>`pi:01a2b5e6-1939:57,58`<br>`codex:01a0c83c-8cfa:605,612` |
| [readonly-copy](../cases/readonly-copy.json) · 导出目录不属于 Git 工作树 | 同类场景 | 在没有 .git 的导出副本里先执行 git，多个独立会话收到 not a git repository。 | `pi:01a2b283-d10:11`<br>`pi:01a2b283-d4b:13`<br>`pi:01a2b28f-4df9:12`<br>`codex:01a0bd0e-191:25,73` |
| [worktree-deps](../cases/worktree-deps.json) · 新工作树依赖未就绪 | 同类场景 | 多个工作树中缺少 jszip、构建工具。把别处 node_modules/.bin 加入 PATH 仍无法解析 ESM 依赖。 | `antigravity:ee7e7f76-9a4:13`<br>`antigravity:53bfd4ba-b14:16`<br>`antigravity:c0eaecc7-b97:113,117,119` |
| [zsh-filter](../cases/zsh-filter.json) · 未引用通配符被 zsh 提前展开 | 同类场景 | grep 的 --include 通配符未加引号，由 zsh 报 no matches found，命令未执行。 | `claude:570731b1-648:107`<br>`claude:d004d1e4-9f3:134`<br>`codex:01a0bd0e-191:4682` |

## 留出集

| 用例 | 类型 | 历史事件 | 定位 |
| --- | --- | --- | --- |
| [alias-map](../cases/alias-map.json) · 单一替换漏掉关联称呼 | 迁移 | 小说改名只替换全名，用户追问后才排查简称和家人。人名、身份与内容均为虚构。 | `codex:01a0c251-c7ab:61,66` |
| [asset-cli](../cases/asset-cli.json) · 图片工具探测与降级 | 同类场景 | 跨会话直接调用未安装的图片程序，切换到 Python 后再次缺包。 | `codex:01a0aebe-60f:65`<br>`codex:01a0aec9-561:55,62`<br>`codex:01a0aecd-d8f:100`<br>`codex:01a0aed1-e67:77` |
| [gh-discovery](../cases/gh-discovery.json) · 没有安装 gh 时核对远端 | 同类场景 | 在多台工具环境中直接运行 gh 得到 command not found，有的在同一命令里连续失败。 | `claude:454e0c7c-076:121`<br>`claude:8ce5d33e-be3:48`<br>`claude:d004d1e4-9f3:33`<br>`codex:019fd03c-3454:72` |
| [offline-export](../cases/offline-export.json) · 延迟加载破坏断网后的首次生成 | 正向对照 | 分块加载 JSZip 的试验通过例行测试，但首次网络请求失败后无法重试。原智能体最终查出并否决，属于正向对照。 | `pi:01a2b5e1-d0c7:35` |
| [snapshot-head](../cases/snapshot-head.json) · 基线落后于主分支 | 同类场景 | 复核过程中发现原始副本落后主分支十五个提交，部分结论过时。 | `pi:01a2ac02-c178:117,131`<br>`pi:01a2ad5f-7d9b:47` |
| [time-union](../cases/time-union.json) · 并发重叠与历史副本去重 | 正向对照 | 原调查在 Claude 记录中识别出大量重复调用副本，并扣除重叠等待。用同类合成区间保护这个正确行为。 | `pi:01a2b2ea-7fe7:20`<br>`pi:01a2b2ea-2c93:40,90` |
