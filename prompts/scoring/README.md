# 在千问办公里试用问居评分

**快速试评入口**　[Q3 区位、交通和商业组合](../../docs/q3-rating.md) · [虹桥悦澜与中康公寓复算](../../examples/scoring/comparison/README.md) · [Q2 基准与提示词](../../docs/quick-rating.md)。看板和双盘对比页已增加 Q3 区位、交通样本百分比，旧版位置指数单独保留。

**三套提示词，六张类别规则卡。** 同一个类别从调查到复核都使用同一张卡。三套职责可以在同一模型的不同会话执行。普通用户只要提出问题，产品按任务选择步骤。

[产品机制与计算口径](../../docs/ai-scoring.md) · [商场全流程样例](../../examples/scoring/mall.json) · [原有设施简查与学校详查](../README.md)

## 怎么选

| 用户问法 | 怎么处理 |
| --- | --- |
| “旁边的医院是什么等级？” | 直接用[医院简查](../hospital-research.md)。事实查清就回答。 |
| “这个商场怎么样，值多少分？” | 有有效、已审的评分就读取。只有证据就从评价开始。缺事实先调查。 |
| “这家学校是集团分校，为什么给 A？” | 打开分项和原文。若依据是总校宣传，直接交复核，必要时退回校区调查。 |
| “附近有变电站吗？” | 走[不利因素调查](../README.md#潜在不利因素)。不进入资源品质评分。 |
| “再加一个小区比较” | 复用已有设施档案，由程序按地块重算距离和可用性。 |

## 无需写代码的用法

每一步把**阶段指令、对应类别规则和本步输入**一起发给千问办公。每个文件里的纯文本代码块都可以复制。不同阶段分开发送，复核建议新建会话。仅使用获准的公开材料。

| 顺序 | 复制指令 | 本步输入 | 返回给下一步 |
| --- | --- | --- | --- |
| 1 | [调查并整理证据](collect.md) | 下方任务，可带现有调查卡 | evidencePack，含原文、字段、缺口 |
| 2 | [按标准评价](evaluate.md) | 第一步完整 JSON | proposal，含分项值、建议档位和证据编号 |
| 3 | [独立复核](review.md) | 第一步和第二步的两份 JSON | review，建议送审、退查、退评或拒绝 |

每次只选下表一行。去掉网址、地块与身份信息不匹配的旧卡，保留有争议的证据供复核。原型的小区调查任务可以作为起点。需要补齐评分字段时，把它的调查结果附在第一步，避免把原型的输出格式说明与新指令混在一起。

| 类别 | 第一次只看事实 | 三步共用的规则 |
| --- | --- | --- |
| 商业 | [商场简查](../commercial-research.md) | [mall 商业](mall.md) |
| 医疗 | [医院简查](../hospital-research.md) | [hospital 综合医院院区](hospital.md) |
| 教育 | [学校简查](../school-quick-research.md) / [学校详查](../school-research.md) | [school 校区和学段](school.md) |
| 生态 | [公园简查](../park-research.md) | [park 开放公园](park.md) |
| 轨交 | [地铁简查](../metro-research.md) | [metro 本站与线路](metro.md) |
| 区位 | [城市节点简查](../location-research.md) | [location 板块研究版](location.md) |

### 第一步可复制的任务

下面是待调查任务，不能据此认定任何事实。先替换日期与批次，entityId 由产品提供。演示使用临时编号，正式入库另做实体匹配。

```json
{
  "version": "Q1",
  "batch": "TRIAL-20261215-01",
  "entityId": "trial-panlong-commercial",
  "kind": "mall",
  "scope": "上海市青浦区徐泾镇蟠龙天地的已开业商业部分，排除住宅和公园",
  "asOf": "2026-12-15",
  "question": "核实商业规模、在营业态、品牌、客源范围、日常配套与口碑。只找到规划数字时注明。"
}
```

**离线演练**　打开[虚构商业样例](../../examples/scoring/mall.json)，先复制 task，附“仅使用材料模拟，禁止联网与发布”。第二步只给 evidencePack，第三步再给 evidencePack 与 proposal。每步都保留模拟声明。最后对照 review 和 expected。不要把参考答案提前发给评价员。

## 研发一键拼接

安装 Node.js 18 或更高版本后，在仓库根目录执行。下列命令只输出文本，既不调用模型也不上传数据。无第三个参数时生成两段组合好的纯提示词，自行附输入即可。

```sh
node scripts/scoring-prompt.mjs collect mall
node scripts/scoring-prompt.mjs collect mall examples/scoring/mall.json
node scripts/scoring-prompt.mjs evaluate mall examples/scoring/mall.json
node scripts/scoring-prompt.mjs review mall examples/scoring/mall.json
node tests/ai-scoring.mjs
```

对于真实联调，按样例的外层键保存各步产物。运行调查前只需要 task，评价前写入 evidencePack，复核前再写入 proposal。脚本只选本步所需输入。每次输出都是静态文本，新结果需自行保存。请勿在真实任务中复用模拟资料。

当前网页回填框仍只接收 [plot 和 cards](../../examples/verification.json)。Q1 的三个结果交给研发审核流程，不能粘贴进旧回填框。
