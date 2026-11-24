# 小肥宝 MastPal · 系统性肥大细胞增多症工作台

> **Systemic Mastocytosis Workbench · NCCN #28 / 罕见病 #75 · 版本 `v0.1.0`**
> 本机优先、私密三出口隔离的患者与照护者随访工作台（当前 `0 患者访谈 · 0 临床审核`；仅做个人客观记录整理与复诊准备，不做诊断、不推算分型、不推荐用药）。

---

## 疾病概要

### 1. 定义
系统性肥大细胞增多症（Systemic Mastocytosis, SM · ICD-10: D47.02 / C96.21）是一类以克隆性异常肥大细胞在骨髓及皮肤、肝脾、胃肠道、骨骼等器官浸润增殖为特征的罕见髓系肿瘤，90% 以上成人患者携带 `KIT D816V` 激活突变。WHO/ICC 分为惰性（ISM）、骨髓型（BMM）、冒烟型（SSM）及进展型（AdvSM：ASM、SM-AHN、MCL）。本工作台仅原话照录病历中的亚型、B 发现与 C 发现，绝不系统推算。

### 2. 医学资料规范和指南情况
- **NCCN Systemic Mastocytosis Guidelines (#28)**：[官方入口（需注册）](https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490) — 对齐 ISM/SSM/ASM/SM-AHN/MCL 分型原话、阿伐替尼/米哚妥林与抗介质随访框架；
- **中国罕见病目录（#75 系统性肥大细胞增多症）** — 辅助患者归集骨髓病理、KIT D816V 与血清类胰蛋白酶复诊记录；
- **NCI CTCAE v5.0**：[官方 PDF 原件](https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf) — 对齐血小板减少（PLT）、中性粒细胞减少（ANC）、贫血（HB）与过敏反应客观分级口径；
- **ClinicalTrials.gov API v2 离线快照（2026-11-24）**：共去重实采 **114 条** 系统性肥大细胞增多症临床试验，登记状态一律标注「未核实」。

### 3. 目前治疗全景概要
- **基础抗介质与应急管理**：规避个人诱因（膜翅目昆虫叮咬、温度骤变、造影剂/NSAIDs 等），规范使用 H1/H2 抗组胺药、色甘酸钠，并随身配备 2 支有效期内肾上腺素自动注射笔；
- **靶向与减瘤治疗**：高选择性 KIT D816V 抑制剂阿伐替尼（Avapritinib）与米哚妥林（Midostaurin），用药期严密监测血小板（PLT <50 ×10⁹/L 警戒）、眶周水肿与出血风险；
- **4 组 8 项核心指标**：`TRYPTASE`（类胰蛋白酶）、`KIT_VAF`（KIT D816V VAF%）、`ANC`、`PLT`、`HB`、`ALP`、`BMD_T`（骨密度 DXA T 值）及 `SM_ANAPHYLAXIS_FLUSH`（过敏潮红离散自评节点，只画节点不连线）。

### 4. 发展趋势
新一代外周高选择性、低脑穿透 KIT D816V 抑制剂（如 Bezuclastinib、Elenestinib）正推进非进展型 ISM/SSM 与进展型 AdvSM 多中心研究。本台临床试验页展示「研究目的 / 给药方式 / 用药方案与关键入排」三要素与 `.tc-score` 评分方块，并强制执行健康人群/预防性疫苗红线排除（`pct: 0`）。

---

## 界面实机渲染截图墙（1280×860 2x）

| 01 看板总览（档案 A · ISM） | 02 4 组 8 项 194px 3D 翻转指标卡 |
| :---: | :---: |
| ![看板总览](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |

| 03 多指标病情一图秀（曲线 + 泳道 + 离散节点） | 04 治疗历程与专科新增弹窗 |
| :---: | :---: |
| ![多指标一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![治疗历程弹窗](docs/shots/v0.1/04-treatment-dialog.png) |

| 05 KIT D816V 负荷与类胰蛋白酶基线 | 06 专护：TKI 血小板与安全随访 |
| :---: | :---: |
| ![KIT与类胰蛋白酶](docs/shots/v0.1/05-kit-tryptase.png) | ![TKI安全随访](docs/shots/v0.1/06-care-tki-safety.png) |

| 07 临床试验三要素与评分方块 | 08 资料库与报告原文（PageView） |
| :---: | :---: |
| ![临床试验匹配](docs/shots/v0.1/07-trials-match.png) | ![资料库报告](docs/shots/v0.1/08-records-docs.png) |

| 09 私密记录隔离区（三出口隔离） | 10 疾病概要抽屉（36 号） |
| :---: | :---: |
| ![私密记录区](docs/shots/v0.1/09-visits-private.png) | ![疾病概要抽屉](docs/shots/v0.1/10-disease-primer.png) |

---

## 快速验证与构建

```bash
npm run build      # 生成 lib/version.js、lib/client.js 与 public/ 定点移植产物
npm run check      # 前端语法门禁 + CSS 类覆盖率门禁 + 全量静态门禁 + 单测
npm run audit      # 45 项全量合规审计
npm pack           # 打包可装入 DSH Desktop 的 .tgz 安装包
```
