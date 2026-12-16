# 问居 Wenju

**快速试评入口**　[Q3 区位、交通和商业组合](docs/q3-rating.md) · [虹桥悦澜与中康公寓复算](examples/scoring/comparison/README.md) · [Q2 基准与提示词](docs/quick-rating.md)。看板和双盘对比页已增加 Q3 区位、交通样本百分比，旧版位置指数单独保留。

[Q3 三阶段提示词](prompts/scoring/quick/q3.md) · [虹桥悦澜](examples/scoring/hongqiao/README.md) · [中康公寓](examples/scoring/zhongkang/README.md) · [结果 JSON](examples/scoring/comparison/result.json)

| 案例 | Q3 参考分 | 区位超过样本比例 | 交通超过样本比例 |
| --- | ---: | ---: | ---: |
| 虹桥悦澜 | 73.8 | 41.7% | 84.6% |
| 中康公寓 | 77.7 | 74.1% | 74.2% |

点开看板的「Q3 · 上海住宅地块样本」查看较低和同分数量。样本含 9,893 个住宅地块，同一小区可能包含多个地块。仅区位与交通有同版全量样本。

输入上海小区名，在同一页查看周边配套、潜在不利因素和调查依据，再加一处小区比较。左侧是居住问答，右侧是可以切换图层的地图与评分看板。

![问居单页原型，展示中远两湾城的地铁、商场、学校、医院和铁路距离](docs/preview.png)

## 打开原型

在仓库页面选择 **Code → Download ZIP**，解压后用当前版本的 Chrome、Edge 或 Safari 打开 `index.html`。也可以单独下载 [index.html](index.html) 后在本地打开。无需安装依赖。

默认示例是中远两湾城 1374 地块，建议先试以下操作。

1. 点击「回放首次调查」，观察地图和已有位置分怎样在补查期间保持可用。
2. 询问「附近的商场多大？口碑怎么样？」查看面积口径和原文，再询问「公办小学是哪所？」对照最近学校和公办地段校。
3. 选择「地铁和商业优先」，观察个人适合度变化。再要求地铁不超过 800 米、铁路至少 300 米，比较同小区的 7576 地块。
4. 点击「居住资源指数」，试着把商场甲从 2 公里拉近至 300 米，再恢复到 2 公里。勾选「模拟教育对口资料缺失」，查看已知五项的参考分。

## AI 资源评价 Q1

[产品与研发规则](docs/ai-scoring.md) · [三步提示词和六类规则](prompts/scoring/README.md) · [虚构商场完整演练](examples/scoring/mall.json)

普通问题只查事实。需要评档时，千问办公先整理证据，再按规则给出分项建议，最后独立复核。程序根据审核后的字段计算分数。Q1 提供可复制的指令和本地拼接脚本，网页目前只接受原有调查卡，尚未接通自动评分或发布。

## 居住资源指数 v0.6

[查看完整评分方案和试算图](docs/resource-index.md) · [计算模块](src/resource-index.mjs) · [自动测试](tests/resource-index.mjs)

区位和交通各占 25%，商业和教育各占 15%，医疗和生态各占 10%。千问办公补充证据，审核后的数据由代码统一计算。潜在不利因素和个人硬条件单列。

虚构案例中，六项齐全为 **83.1 分**。缺教育对口资料时显示 **参考 84.4 分 · 已覆盖 85% 权重**，并注明可能范围。参考分要求至少四项已知且覆盖权重达到 70%，不计入正式排名。资料更少时先展示已有位置指数。

## 版本与范围

当前离线原型在 v0.5 地图上增加了 v0.6 评分试算。内置地图快照覆盖 9,893 个具名住宅地块，同一小区可能对应多个地块。两个示例地块有预核资料和 v0.5 配套试算。v0.6 尚未发布真实地块的资源指数。其他地块以地图位置结果为主。对话使用本地规则，调查回放使用预先核对的资料。实时联网调查需要在千问办公里单独运行并回填。

分数和权重用于产品评审。距离是地块参考点到设施的近似直线距离。学校位置不能确定入学资格，设施距离也不能单独用于判断实际影响。

## 周边设施调查

[打开提示词目录](prompts/README.md)可单独使用 15 份简查指令。先看地图，点设施详情或在「千问办公」里输入问题，检查本次核查范围，再复制到千问办公执行。一次最多查三个主题，返回 JSON 后手动回填，不自动改分。

- [医院](prompts/hospital-research.md)、[商场](prompts/commercial-research.md)、[公园](prompts/park-research.md)、[地铁](prompts/metro-research.md)、[区位](prompts/location-research.md)、[小区与新闻](prompts/community-research.md)
- [学校简查](prompts/school-quick-research.md)用于确认性质和招生范围，追问教师、梯队或升学时切换到[学校详查](prompts/school-research.md)。
- [八类潜在不利因素](prompts/README.md#潜在不利因素)分别核对铁路、变电站、快速路、露天轨交、环卫、加油站、工业用地和墓园。

## 研发参考

- [原版产品需求与开发方案（v0.5 Word）](docs/wenju-v0.5.docx)
- [架构图、千问办公回填与联调说明](docs/integration.md)
- [核查结果 JSON 样例](examples/verification.json)
- [v0.5 评分函数](src/scoring.mjs) 和 [样例验证](tests/verify.mjs)
- [页面模板](src/app.html) 和 [构建脚本](build.mjs)

使用 Node.js 18 或更新版本，在项目根目录运行以下命令。模板与评分函数可独立编辑。构建脚本复用现有单文件中的地图快照，保留原版 `index.html` 再构建。

```sh
node tests/ai-scoring.mjs
node tests/resource-index.mjs
node tests/verify.mjs
node build.mjs
node tests/school-prompt.mjs
node tests/facility-prompts.mjs
```

## 数据来源

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。上海快照取自 [Geofabrik](https://download.geofabrik.de/asia/china/shanghai.html)，时间为 2026-12-13 UTC。衍生地图数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，可通过页面底部「数据与局限 → 导出地图数据库」获取。学校、医院、商场及小区报道的原文链接见对应调查卡片。
