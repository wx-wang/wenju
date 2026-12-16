# 问居 Q2 · AI 快速参考评分

**快速试评入口**　[Q3 区位、交通和商业组合](q3-rating.md) · [虹桥悦澜与中康公寓复算](../examples/scoring/comparison/README.md) · [Q2 基准与提示词](quick-rating.md)。看板和双盘对比页已增加 Q3 区位、交通样本百分比，旧版位置指数单独保留。

2026 年 12 月 16 日｜产品试验版｜[虹桥悦澜试跑报告](../examples/scoring/hongqiao/README.md) · [计算代码](../src/quick-rating.mjs) · [保留的 Q1 详评](ai-scoring.md)

## 如何使用

先展示位置结果。要快速了解配套时，采用 Q2。要确认某项评级、准备入库或遇到争议，再按 Q1 查单项明细。旧位置分、Q2 参考分、Q1 正式审核结果分别保存，禁止相互覆盖、计算涨跌或跨版本混排。

三套提示词继续沿用调查、评价、复核的分工。每次复制一份指令，附同一张[六维规则卡](../prompts/scoring/quick/rules.md)和本步材料。

| 步骤 | 附加输入 | 输出 |
| --- | --- | --- |
| [调查](../prompts/scoring/quick/collect.md) | 地块、日期、地图候选与缺口 | evidencePack，含事实、距离依据和限制 |
| [评价](../prompts/scoring/quick/evaluate.md) | evidencePack | proposal，逐维给等级、依据和可推翻的条件 |
| [复核](../prompts/scoring/quick/review.md) | evidencePack 与 proposal | review，逐维确认、退查或退评 |
| 程序计算 | 三步结果与原任务 | 仅供参考的等级、分项与总分 |

每步 JSON 头含 version、plot、asOf，rows 的键固定为 location、transit、mall、education、hospital、park。完整结构见[真实试跑输入](../examples/scoring/hongqiao/input.json)。脚本按步骤隔离输入，评价不接收旧分或预期答案。程序检查字段和证据引用，证据是否真实、独立以及与判断是否相符仍需复核。

## 准入与计算

- 先识别对象，核实已运营、可使用及关键功能。缺完整目录、家长评价或全市百分位时，可以根据可核事实给参考级。无法识别、关键矛盾、已停用、证据或测距不足、复核未通过的维度保留缺口。D 必须有实证。
- 每一维只评一项代表资源或一个可解释组合，保存选择依据。尤其要说明为何选这座商场或这家医院。不按设施总数累加，避免在候选不全时误称已查全。资源品级不能直接替代地块实际得分。
- 采用 [v0.6](resource-index.md) 的 S/A/B/C/D 映射 100/90/75/60/40，六维权重为区位 25%、交通 25%、商业 15%、教育 15%、医疗 10%、生态 10%。距离沿用原曲线插值。缺失或超过 5 公里不强行外推。
- 区位和交通评的是本地块，等级条件已包含地理关系，不再扣距离。商业、医院、公园按等级分乘同类距离系数。公园可以落在已公开确认的活动点，需标注实际对象。禁止将活动点兼作商业入口。
- 教育对当年地段内两学段的共同供给评级，沿用教育内部距离权重 15%，其余 85% 用供给等级分。距离分取小学和初中系数的均值乘 100。多校区时计算所有候选组合上下限，取两端中点作为展示值。不暗示均匀派位，也不代表录取概率。缺学段或有决定性冲突时不算该维。
- 已知至少四维且权重合计不低于 70% 才按已知权重折算。用原始精度加权，最后保留一位小数。即便六维都有值仍然是参考结果。覆盖权重与证据可信度分开。存在缺项时比较共同项目，不可用删掉弱项后的高分作推荐。
- 一条新闻、不利因素、展会特殊时段和个人偏好单列。未校准前不得发布全市排名。正式档案仍须按 Q1 重新审核。

## 研发复算

在仓库根目录用 Node.js 18+ 运行。前三条只生成指令文本，需由人或模型执行，再把结果写进对应的 JSON 键。以下演示第四条开始使用已保存的调查与自核结果，不会自动联网或重复调查。

```sh
node scripts/quick-rating.mjs collect examples/scoring/hongqiao/input.json
node scripts/quick-rating.mjs evaluate examples/scoring/hongqiao/input.json
node scripts/quick-rating.mjs review examples/scoring/hongqiao/input.json
node scripts/quick-rating.mjs score examples/scoring/hongqiao/input.json
node examples/scoring/hongqiao/check.mjs
node tests/quick-rating.mjs
```

本版只调整评级规则、提示词和本地计算。网页原有回填框仍使用调查卡格式。Q2 的等级证据不是 Q1 的逐项分数，现有网页不会自动接收或发布 Q2 结果。
