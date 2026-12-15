# 问居 Wenju

输入上海小区名，在同一页查看周边配套、潜在不利因素和调查依据，再加一处小区比较。左侧是居住问答，右侧是可以切换图层的地图与评分看板。

![问居单页原型，展示中远两湾城的地铁、商场、学校、医院和铁路距离](docs/preview.png)

## 打开原型

在仓库页面选择 **Code → Download ZIP**，解压后用当前版本的 Chrome、Edge 或 Safari 打开 `index.html`。也可以单独下载 [index.html](index.html) 后在本地打开。无需安装依赖。

默认示例是中远两湾城 1374 地块，建议先试以下操作。

1. 点击「回放首次调查」，观察地图和已有位置分怎样在补查期间保持可用。
2. 询问「附近的商场多大？口碑怎么样？」查看面积口径和原文，再询问「公办小学是哪所？」对照最近学校和公办地段校。
3. 选择「地铁和商业优先」，观察个人适合度变化。再要求地铁不超过 800 米、铁路至少 300 米，比较同小区的 7576 地块。

## 版本与范围

v0.5 是离线交互原型。内置地图快照覆盖 9,893 个具名住宅地块，同一小区可能对应多个地块。两个示例地块有预核资料和综合试算。其他地块以地图位置结果为主。对话使用本地规则，调查回放使用预先核对的资料。实时联网调查需要在千问办公里单独运行并回填。

分数和权重用于产品评审。距离是地块参考点到设施的近似直线距离。学校位置不能确定入学资格，设施距离也不能单独用于判断实际影响。

## 学校调查

[学校调查提示词与验收样例](prompts/school-research.md)覆盖招生地段、升学、师资、场地、课程、督导、民间梯队与家长反馈。原型根据问题或所选学校自动附上调查指令。点击「千问办公」展开任务，核对后复制到千问办公执行，再粘贴 JSON 回填。原型不自动联网或更改学校评分。

## 研发参考

- [产品需求与开发方案（Word）](docs/wenju-v0.5.docx)
- [架构图、千问办公回填与联调说明](docs/integration.md)
- [核查结果 JSON 样例](examples/verification.json)
- [评分函数](src/scoring.mjs) 和 [样例验证](tests/verify.mjs)
- [页面模板](src/app.html) 和 [构建脚本](build.mjs)

使用 Node.js 18 或更新版本，在项目根目录运行以下命令。模板与评分函数可独立编辑。构建脚本复用现有单文件中的地图快照，保留原版 `index.html` 再构建。

```sh
node tests/verify.mjs
node build.mjs
node tests/school-prompt.mjs
```

## 数据来源

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。上海快照取自 [Geofabrik](https://download.geofabrik.de/asia/china/shanghai.html)，时间为 2026-12-13 UTC。衍生地图数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，可通过页面底部「数据与局限 → 导出地图数据库」获取。学校、医院、商场及小区报道的原文链接见对应调查卡片。
