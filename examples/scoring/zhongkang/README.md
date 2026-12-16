# 中康公寓 · Q3 参考分 77.7

[查看 Q3 双盘复算与商业叠加](../comparison/README.md) · [新版计算结果](../comparison/result.json)

区位超过 **74.1%**、交通超过 **74.2%** 的上海住宅地块样本。分母为 9,893 个地块，同分不计入超过数。综合分仅供参考。

## Q2 基准记录 · 75.5 分

2026-12-16｜闵行区龙柏三村青杉路 26 弄｜[本次证据与评级](input.json) · [计算结果](result.json) · [复算脚本](check.mjs) · [Q2 规则](../../../docs/quick-rating.md)

**走到车站之前，中康公寓有明显距离优势。上车以后，虹桥悦澜有更多线路选择。** 中康公寓到最近站的地图直线约 129 米，比快照中 9,893 个地块里的 9,793 个更近。虹桥悦澜能直接使用两条线路。两处的通勤优劣取决于工作地点。

## 并排比较

| 分项 | 权重 | 中康公寓等级 | 中康公寓 | 虹桥悦澜 | 对总分差的贡献（中康减悦澜） |
| --- | ---: | ---: | ---: | ---: | ---: |
| 区位 | 25% | B | 75.0 | 75.0 | 0.00 |
| 交通 | 25% | B | 75.0 | 90.0 | −3.75 |
| 商业 | 15% | A | 85.4 | 83.4 | +0.30 |
| 教育 | 15% | B | 77.3 | 71.9 | +0.81 |
| 医疗 | 10% | B | 73.1 | 67.2 | +0.59 |
| 生态 | 10% | A | 62.6 | 75.2 | −1.27 |
| 合计 | 100% | | **75.5** | **78.8** | **−3.32** |

以未舍入贡献计算，两项总分分别为 75.466275 和 78.7845。剔除交通后将另外五项按 75% 重新折算，中康公寓 75.6，虹桥悦澜 75.0。仅作敏感性分析，本次未改任何参数。按 Q2 规则，129 米和 799 米的单线站点可能同档。区位同样有边界问题，第二个核心节点虹桥火车站为 5,179 米，距 5 公里阈值仅差 179 米。

## 哪些依据改变了判断

- **定位和交通。** 采用快照地块 w1373105066。相邻的“龙柏三村”地块 w1195543942 到最近站约 256 米，不能混用。中康公寓旧位置指数 55，周边 1.5 公里 90 个样本中并列第 33。近 [漕河泾开发区](https://www.shanghai.gov.cn/nw4411/20260814/f8308e7f948247e892a4e8726d3b73b1.html)节点约 2.83 公里。龙柏新村和紫藤路在同一条 [10 号线航中路支线](https://jtw.sh.gov.cn/zxzfxx/20180605/0010-2372.html)。去虹桥火车站需换车。小区到车站参考点 129 米，未实测步行和进站。
- **商业。** 快照收录虹井生活广场约 203 米。以可定位的[上海万象城](https://www.meet-in-shanghai.net/cn/guide/shanghai-mixc-has-an-outdoor-street-and-a-1000squaremeter-green-social-center-188261/)为区域商业代表，约 805 米。参考[商圈客流记录](https://app.xinhuanet.com/news/article.html?articleId=2026040923a0f2bf8b2045d3ab0fcdd420c2d2a0)和[近期活动](https://www.shanghai.gov.cn/nw17239/20261015/ed421e8a86114a5bb1714148dacab1ce.html)。[爱琴海购物公园](https://aegeangroup.com.cn/project/street_detail.aspx?ID=16)也临近龙柏新村站，[商场点位](https://ditu.amap.com/place/B0FFG3339P)公开坐标精度有限，本次未单独计入。
- **教育。** [小学地段](https://www.shanghai.gov.cn/mhqywjy/20260408/883a040956604fa7a0382dd89e59b899.html)和[初中地段](https://www.shanghai.gov.cn/mhqywjy/20260617/d2fa95eaaa9f4acf80f7715fbc123a68.html)均点名中康公寓及青杉路 26 弄，分别是龙柏第一小学、上海市龙柏中学，地图约 666、618 米。[小学资源表](https://www.shanghai.gov.cn/mhqywjy/20260408/7bea228417df4bd6aa2f0dcd969a85d6.html)和[初中资源表](https://www.shanghai.gov.cn/mhqywjy/20260408/9fd7ed5e28d44a85a78c5793dfeb0ccc.html)显示校舍与规定教室设备符合基本标准。评价供给和距离，不预测教学成果或个人录取。
- **医疗。** 以近距离多科服务为准，取约 902 米的[合川莱茵中医医院](https://m.tcmmh.com/plus/list.php?tid=1)。[区医保信息](https://zwgk.shmh.gov.cn/mh-xxgk-cms/website/mh_xxgk/xxgk_ylbzj_zhzw_jgxx_xsdw/content/4C412FED-3697-11ED-98AC-AE63F230779F.htm)用于核对机构及地址。两小区医疗分的差异包含距离因素，不代表医院水平排名。
- **生态。** [闵行文化公园](https://lhsr.sh.gov.cn/ywdt/20230605/b0b29b59-a60e-4d07-9981-8721b2a4847c.html)总面积约 84.84 公顷，兼有运动和[公共文化活动](https://www.shanghai.gov.cn/nw15343/20261102/42327ae5466b4a6b84c55abe00447273.html)。约 1.18 公里是图形边界距离。虹桥悦澜采用实际休闲活动点，两种距离对入园体验的可比性有限。
- **小区自身。** [闵行区竣工备案记录第 14 条](https://zwgk.shmh.gov.cn/mh-xxgk-cms/website/mh_xxgk/xzxk11/content/739c619b-ec9d-4ec8-b626-332b4b1e423c.htm)列有虹桥镇虹井小区、中康公寓小区综合整治住宅修缮项目（2403MH0031），日期为 2025-09-17。另有[加梯开工报道](https://sghexport.shobserver.com/html/baijiahao/2021/02/28/370848.html)提及 168、169、170 号，不能据此认定所有楼栋均已安装或在用。建议逐栋查验。外环高速约 893 米，地图距离不代表室内噪声。这些信息不进入资源总分。

地图数据来自仓库内 2026-12-13 UTC 的 [OpenStreetMap 衍生快照](https://www.openstreetmap.org/copyright)。不同设施采用点位或几何边界的近似直线距离。分档由同一助手查询、自核，使用原有算法计算，未独立评审。重跑方式为在仓库根目录执行 `node examples/scoring/zhongkang/check.mjs`，不自动刷新网页来源。
