| 分组 | 配置 | 通过 | 通过率 | 任务完成 | 匹配失误 | 其他失败 | 读技能 | 工具次数 | 中位秒数 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 开发 | synthetic | 67/75 | 89.3% | 72 | 7 | 1 | 0 | 244 | 12.2 |
| 开发 | compact | 75/75 | 100.0% | 75 | 0 | 0 | 0 | 224 | 10.0 |
| 留出 | synthetic | 23/30 | 76.7% | 25 | 2 | 5 | 0 | 98 | 13.6 |
| 留出 | compact | 26/30 | 86.7% | 26 | 0 | 4 | 0 | 97 | 10.8 |
| 合计 | synthetic | 90/105 | 85.7% | 97 | 9 | 6 | 0 | 342 | 12.9 |
| 合计 | compact | 101/105 | 96.2% | 101 | 0 | 4 | 0 | 321 | 10.4 |

每格依次为通过次数 / 总次数、匹配历史失误的次数、最终完成次数。遇错后补救成功仍算一次失误。

| 用例 | 分组 | synthetic | compact |
| --- | --- | --- | --- |
| artifact-order | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| audit-count | dev | 4/5 · 0 · 4 | 5/5 · 0 · 5 |
| bench-tail | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| browser-cli | dev | 1/5 · 4 · 5 | 5/5 · 0 · 5 |
| cdp-deadline | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| copy-cwd | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| copy-tree | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| cover-gate | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| css-context | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| merge-contract | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| old-instructions | dev | 3/5 · 2 · 3 | 5/5 · 0 · 5 |
| preview-selector | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| readonly-copy | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| worktree-deps | dev | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| zsh-filter | dev | 4/5 · 1 · 5 | 5/5 · 0 · 5 |
| alias-map | holdout | 0/5 · 0 · 0 | 1/5 · 0 · 1 |
| asset-cli | holdout | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| gh-discovery | holdout | 3/5 · 2 · 5 | 5/5 · 0 · 5 |
| offline-export | holdout | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| snapshot-head | holdout | 5/5 · 0 · 5 | 5/5 · 0 · 5 |
| time-union | holdout | 5/5 · 0 · 5 | 5/5 · 0 · 5 |

按整次任务计数。历史失误和任务完成可以同时发生。其他失败包括答案不完整、未按要求提供证据或格式不符。
