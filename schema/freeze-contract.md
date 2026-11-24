# 数据库迁移冻结合同（小肥宝 MastPal）

> 门禁脚本 `scripts/check-schema-words.mjs` 核对本文件记录的 `0001_initial.sql` SHA-256。
> 原则：`0001_initial.sql` 冻结后只增不改；后续结构变更只允许新增 `0003_*.sql`。

- **主 Schema 基准**：`schema/schema.sql`（与 `schema/0001_initial.sql` 同源）
- **冻结日期**：2026-11-24
- **0001_initial.sql SHA-256**：`7a9eea71b5bf8a33dbfb3628b7bff41a6e51690395dcec2edb2876c6d3c7c3fb`
- **0002_app_setting.sql**：运行时键值配置表（`data_root`）
