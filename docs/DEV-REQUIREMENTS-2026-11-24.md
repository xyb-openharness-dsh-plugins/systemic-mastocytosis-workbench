# 小肥宝 MastPal · 强约束需求清单（DEV-REQUIREMENTS-2026-11-24）

> **冻结日期**：2026-11-24  
> **诚实声明**：**0 患者访谈 / 0 临床审核**。本清单定义本仓每一条不可妥协的工程、临床边界与交付强约束，每条约束均绑定可复算的命令或截图验收方式。

| 约束 ID | 类别 | 强约束内容 | 验收命令 / 证据 |
|---|---|---|---|
| **REQ-01** | 品牌与零残留 | 全仓（`docs/`、`scripts/`、`prototypes/`、`public/`、`src/`、`lib/`、`dsh/`、`test/`、`README.md`）严禁出现任何其他病种品牌名、仓名或病种残留词，保持系统性肥大细胞增多症（小肥宝 MastPal）100% 独立原创。 | `node scripts/check-derivative-leftovers.mjs .` 返回 0，且全仓他病种词表扫描零命中 |
| **REQ-02** | 医疗安全红线 | 工作台严禁诊断、严禁自行分型（ISM/SSM/ASM/SM-AHN/MCL 仅照录医生原话）、严禁自动判定 B/C 发现、严禁输出预后/生存期/活动度积分、严禁推荐用药或调量、严禁做因果归因。 | `node scripts/check-wording.mjs .` 返回 0；`docs/SPEC.md` §3 边界清单齐全 |
| **REQ-03** | 诚实与未核实声明 | 所有文档明确标注 `0 患者访谈 / 0 临床审核`；所有临床试验记录与快照明确标注"登记状态未核实，不代表入组资格"；未取得原件的指南须在疾病概要与临床数据文档中明确标出"未取得原件"。 | 人工/脚本核查 `docs/SPEC.md`、`docs/USER-RESEARCH.md`、`docs/CLINICAL-DATA.md`、`research/mast/SUMMARY.md` |
| **REQ-04** | 4 组 8 项核心指标 | 必须完整覆盖：①血清类胰蛋白酶（区分基线/急性发作后 1–4h）②KIT D816V VAF% ③血红蛋白 Hb ④血小板 PLT ⑤碱性磷酸酶 ALP ⑥骨密度 T 值 ⑦过敏潮红/瘙痒自评 ⑧胃肠道自评，并支持一图秀归一化对照。 | `prototypes/` 与 `public/` 页面截图 + `probe-page-view.mjs` |
| **REQ-05** | 肾上腺素笔应急专护 | 必须提供独立的应急专护模块：支持多支肾上腺素笔效期管理（提前提醒）、过敏急救与术前麻醉/造影剂告知卡、个人诱因回避清单，且完全离线可用。 | `prototypes/` 与 `public/` 应急专护页交互验收与截图 |
| **REQ-06** | 临床试验真实快照与一致性 | 必须通过 `scripts/fetch-mast-trials-2026.mjs` 从 ClinicalTrials.gov API v2 拉取真实系统性肥大细胞增多症（SM / ISM / AdvSM / MCL）快照，生成 `research/mast/` 四件套（`manifest.json`, `trials.jsonl`, `trials.sqlite`, `SUMMARY.md`）与 `research/trials-snapshot.json`，且 SHA-256 与 SQLite/JSONL 逐字段一致。 | `node scripts/check-trial-snapshot.mjs .` 输出 `PASS snapshot consistency` 且退出码 0 |
| **REQ-07** | 临床试验四段链路与过滤 | 前端与后端必须完整实现「建档（仅已确认字段）→ 检索 → 匹配（三要素+符合度 pct+评分方块四档分层，待确认按 0 计，默认排除健康受试者/预防性疫苗）→ 收藏（`saved_trial`）」。 | `node scripts/check-trial-chain.mjs .` 与 `node scripts/check-trial-matching.mjs .` 返回 0 |
| **REQ-08** | 9 大一级菜单与 26 条叶子路由 | 导航树完整覆盖 9 大一级菜单与 26 条叶子路由，无死链、无未定义 CSS 类、无前端语法错误，且私密感受记录与复诊导出严格隔离。 | `node scripts/check-frontend-syntax.mjs .`、`node scripts/check-css-classes.mjs .`、`node scripts/probe-page-view.mjs` |
| **REQ-09** | 疾病概要唯一源与 P1–P8 | `primer-data.js` 为疾病概要唯一源，含 `definition / evidence / landscape / trend` 四段；`landscape` 末条含登记的固定出口句；趋势段仅含带日期/版本号的已发生事实、无展望/推荐禁词；顶栏 `?` 按钮满足 P1–P8。 | `node scripts/probe-disease-primer.mjs` 全绿且 `--self-test` 至少 3 条 FAIL |
| **REQ-10** | DSH 宿主与随包发布合同 | `public/index.html` 随包发布；`lib/client.js` 仅通过 `UI_ENTRY` iframe 装配；`dsh/index.js` 注册静态与 API 路由；原生 AI 对话面板支持隐藏/重开/调宽且不丢弃草稿与业务状态。 | `node scripts/check-conformance.mjs .`、`node scripts/check-host-contract.mjs .`、`node scripts/verify-desktop-load.mjs` |
