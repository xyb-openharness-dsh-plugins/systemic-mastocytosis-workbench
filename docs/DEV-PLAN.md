# 小肥宝 MastPal · 研发与验收计划（DEV-PLAN）

> **诚实声明**：本研发计划基于 M0–M1 规格基线与 M4 临床试验实测快照（114 条）编排，**0 患者访谈 / 0 临床审核**；外部推广前须补齐真实患者访谈与专科医生审核里程碑。

## 1. 里程碑总览（M0–M6）

| 里程碑 | 目标与产出 | 负责角色 | 核心验收门禁 | 状态 |
|---|---|---|---|---|
| **M0 病种研究与规格冻结** | 补全 10 份原创病种文档（含 `SPEC.md`、`DEV-REQUIREMENTS-2026-11-24.md`、`DIFF-MATRIX.md`、`PATIENT-FLOW.md`、`SCENARIOS.md`、`USER-RESEARCH.md`、`INTERACTION-DESIGN.md`、`CLINICAL-DATA.md`、`DEV-PLAN.md`），零他病种残留 | `sm-analyst` | `check-derivative-leftovers.mjs`、文档完整性与诚实声明核对 | **已完成** |
| **M4 临床试验真实快照** | 撰写 `scripts/fetch-mast-trials-2026.mjs`，拉取 ClinicalTrials.gov API v2 真实 SM/ISM/AdvSM/MCL 快照（114 条），生成 `research/mast/` 四件套与 `research/trials-snapshot.json` | `sm-analyst` | `node scripts/check-trial-snapshot.mjs .` 返回 `PASS` | **已完成** |
| **M1–M2 原型基线与疾病概要** | 构建 `prototypes/v0.2/`（含 `index.html`、`primer-data.js`、`primer.js`、`primer.css`、`demo-data.js`），完整实现 9 大一级菜单、26 条叶子路由、4 组 8 项一图秀、B/C 发现原话区、肾上腺素笔应急专护与临床试验四段链路 | `sm-builder` | `probe-disease-primer.mjs`、`probe-page-view.mjs`、`check-css-classes.mjs`、`check-frontend-syntax.mjs` | 待执行 |
| **M3 生产前端与 DSH 宿主装配** | 同步提升至 `public/`，完善 `dsh/index.js`（静态前缀 + API 路由 + `trialMatch`）、`lib/client.js`（`UI_ENTRY` iframe 装配与原生 AI 面板合同）及 `src/` 本机数据层 | `sm-builder` | `check-host-contract.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-wording.mjs` | 待执行 |
| **M5 全链路测试与实机装包** | 补齐 `test/*.test.mjs` 回归用例，跑通 `check-conformance.mjs`、`check-workbench-package.mjs`、`check-install.mjs` 与 `verify-desktop-load.mjs`，装入 DSH Desktop 实测截图 | `sm-builder` / `verifier` | 全套 `scripts/check-*.mjs` 全绿 + Desktop 实机加载通过 | 待执行 |
| **M6 临床与患者验证（发布前置）** | 开展 ≥5 例 SM 患者/家属访谈 + ≥1 位血液科与变态反应科医生文案与边界审核，更新 `USER-RESEARCH.md` 与 `RELEASE.md` | 项目团队 | 访谈记录与医生审核签字归档 | 待排期（当前 0 访谈 / 0 审核） |

## 2. 文件所有权与并发边界

- **Analyst 边界（本次已完成）**：仅维护 `docs/` 10 份原创文档、`scripts/fetch-mast-trials-2026.mjs`、`research/mast/` 四件套与 `research/trials-snapshot.json`；不触碰 `prototypes/`、`public/`、`src/`、`lib/`、`dsh/`、`test/`。
- **Builder 边界（交接给 `@sm-builder`）**：基于 `docs/SPEC.md`、`docs/DEV-REQUIREMENTS-2026-11-24.md` 与 `research/trials-snapshot.json`（114 条真实快照）实现 `prototypes/`、`public/`、`src/`、`lib/`、`dsh/` 与 `test/`。

## 3. 风险与缓解措施

1. **他病种残留风险**：每次合并前强制执行 `node scripts/check-derivative-leftovers.mjs .` 并辅以全仓关键词扫描。
2. **医疗越界话术风险**：在 UI 渲染层与演示数据层统一执行 `node scripts/check-wording.mjs .`，严禁出现自动分型、B/C 发现判定、预后打分或用药推荐。
3. **临床试验数据口径漂移**：前端与 `trialMatch` 后端统一以 `research/trials-snapshot.json`（与 `research/mast/trials.sqlite` 同源）为准，且默认过滤 `healthyVolunteers: true` 与预防性疫苗研究。
