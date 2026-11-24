# 小肥宝 MastPal · 临床参考数据与试验快照说明（CLINICAL-DATA）

> **诚实声明**：**0 患者访谈 / 0 临床审核**。本工作台所含医学分类参考与临床试验快照仅用于患者信息整理与复诊准备，**所有临床试验登记状态未核实，不代表入组资格，请以官方登记页及主治医生评估为准**。

## 1. 临床参考规范清单

| 机构 | 文件名 | 版本 / 年份 | 原件获取状态 | 本台用途与边界 |
|---|---|---|---|---|
| NCCN | NCCN Clinical Practice Guidelines in Oncology: Systemic Mastocytosis（NCCN #28） | 现行公开版本（具体页码待核） | **未取得原件**（据公开目录与二次摘要） | 仅用于梳理随访关注维度（亚型分层、抗介质治疗、KIT 靶向、骨健康、应急笔），不引用未核实条文 |
| WHO | WHO Classification of Tumours: Haematolymphoid Tumours（系统性肥大细胞增多症章节） | 第 5 版（2022） | **未取得原件**（据公开二次文献） | 统一现行亚型命名（ISM、BMM、SSM、ASM、SM-AHN、MCL），不混用过时旧名 |
| 国家卫健委等 | 罕见病目录（肥大细胞增多症，#75） | 公开目录 | 公开目录已核对 | 确认中文规范病名与罕见病身份 |
| ClinicalTrials.gov | API v2 真实检索快照（`research/mast/`） | 快照日期 `2026-11-24` | **已取得真实 API 快照** | 支撑本台离线临床试验检索、三要素+评分方块对照与收藏 |

## 2. 4 组 8 项核心指标参考口径（仅供记录对照，不作诊断依据）

| 组别 | 指标名称 | 单位 | 关键记录维度 | 参考口径说明（以各医院检验单为准） |
|---|---|---|---|---|
| 肥大细胞负荷 | 血清类胰蛋白酶（Serum Tryptase） | `ng/mL` | 强制区分「基线」/「急性发作后 1–4h」 | 常规参考常低于 11.4 ng/mL；WHO 次要标准参考 >20 ng/mL（需医生鉴别 HαT）；SSM B-finding 参考 >200 ng/mL |
| 肥大细胞负荷 | `KIT D816V` VAF | `%` | 样本来源（外周血 / 骨髓）及检测方法（ddPCR/NGS） | 反映突变负荷趋势；工作台仅记录数值，不做阈值判定 |
| 血象与造血 | 血红蛋白（Hb） | `g/L` | 常规血常规日期 | 关注贫血变化，具体是否构成 C 发现由医生判断 |
| 血象与造血 | 血小板计数（PLT） | `×10⁹/L` | 常规血常规日期 | 关注血小板减少及阿伐替尼等靶向药期间监测（医生常重点关注 <50×10⁹/L 阈值） |
| 肝脾与骨代谢 | 碱性磷酸酶（ALP） | `U/L` | 肝功能化验日期 | 反映肝胆/骨代谢变化，结合超声/CT 原话记录 |
| 肝脾与骨代谢 | 骨密度 T 值（BMD T-score） | `SD` | 测量部位（腰椎 / 股骨颈 / 全髋） | DXA 报告原值，关注骨量减少/骨质疏松与骨折史 |
| 介质症状自评 | 过敏潮红与皮肤瘙痒自评 | `0–10 分` | 发作频率与诱因备注 | 患者主观记录，仅用于纵向趋势对照 |
| 介质症状自评 | 胃肠道介质症状自评 | `0–10 分` | 腹泻/腹痛/反酸及伴随用药 | 患者主观记录，仅用于纵向趋势对照 |

## 3. 临床试验快照实测统计（2026-11-24）

通过 `node scripts/fetch-mast-trials-2026.mjs` 从 ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）实测拉取，并经 `node scripts/check-trial-snapshot.mjs .` 校验通过（`PASS snapshot consistency: 1 snapshot(s)`）：

- **快照日期**：`2026-11-24`（拉取时间 UTC：`2026-11-24T14:20:57.671Z`）
- **去重后总条数**：**114 条**（JSONL 与 SQLite 均为 114 条，4 条检索式状态均 `ok`）
- **研究类型分布**：干预性研究（`INTERVENTIONAL`）77 条、观察性研究（`OBSERVATIONAL`）35 条、扩大可及（`EXPANDED_ACCESS`）2 条
- **招募状态分布**：`RECRUITING` 15 条、`NOT_YET_RECRUITING` 2 条、`ACTIVE_NOT_RECRUITING` 7 条、`COMPLETED` 61 条、`UNKNOWN` 11 条、`TERMINATED` 9 条、`WITHDRAWN` 7 条、`AVAILABLE` 1 条、`NO_LONGER_AVAILABLE` 1 条
- **临床分期分布**：`PHASE2` 43 条、`PHASE1` 15 条、`PHASE3` 12 条、`PHASE4` 2 条、`EARLY_PHASE1` 1 条、`N/A` / `NA` 50 条（含多期重叠计数）
- **中国中心参与**：**3 条**含中国研究中心（`China`）
- **健康受试者标记**：**7 条**标记 `healthyVolunteers: true`，匹配引擎默认过滤健康受试者队列与预防性疫苗研究

### 3.1 四组检索式命中明细

| `source_id` | 检索条件（`query.cond`） | API `totalCount` | 本次拉取 | 状态 |
|---|---|---:|---:|---|
| `ctgov-sm` | `Systemic Mastocytosis` | 107 | 107 | `ok` |
| `ctgov-ism` | `Indolent Systemic Mastocytosis` | 22 | 22 | `ok` |
| `ctgov-advsm` | `Advanced Systemic Mastocytosis` | 21 | 21 | `ok` |
| `ctgov-mcl` | `Mast Cell Leukemia` | 74 | 74 | `ok` |

### 3.2 快照产物与完整性校验

- `research/mast/trials.jsonl`（SHA-256: `3546adae543443118fc16a137e158d4492afb35d95377f8ed04489f3ca73195c`）
- `research/mast/trials.sqlite`（SHA-256: `500a0c9ea9475db0d05c53f321f3ad3b6ef7b8f4370b9af9c7ed3878da00b50a`）
- `research/mast/manifest.json`
- `research/mast/SUMMARY.md`
- `research/trials-snapshot.json`（前端/服务端读取用整合 JSON）

## 4. 刷新与过期策略

- 建议每 30–90 天重新运行 `node scripts/fetch-mast-trials-2026.mjs` 与 `node scripts/check-trial-snapshot.mjs .` 刷新快照；
- 超过 90 天未刷新时，界面在「临床试验」与「设置 · 临床参考数据包」中温和提示快照日期已较久，建议点击官方 ClinicalTrials.gov 链接核对最新招募状态。
