/* 系统性肥大细胞增多症（Systemic Mastocytosis · 小肥宝 MastPal · NCCN #28 / 罕见病 #75）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 系统性肥大细胞增多症数据层红线（0 判读列）：
 *   A. 全库不设任何判读/结论/分期推算/入组资格列；
 *   B. WHO/ICC 亚型（ISM/SSM/ASM/SM-AHN/MCL）与 B 发现、C 发现仅在 sm_pathology 原话照录，严禁系统推算；
 *   C. 血清类胰蛋白酶（TRYPTASE）、KIT D816V VAF%、血象（ANC/PLT/HB）、ALP、DXA 骨密度 T 值（BMD_T）仅存客观数值与化验单自带参考区间；
 *   D. 过敏潮红与介质发作自评（SM_ANAPHYLAXIS_FLUSH）为 0–4 离散自评节点，不连折线；
 *   E. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   F. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 ISM 惰性初诊基线 / AdvSM 阿伐替尼长期随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊/靶向启动锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「骨髓确诊与基线建档日」「阿伐替尼启动日」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- mast_burden / hematology_cytopenia / organ_bone / bone_symptom
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（检验类百分比） / abs（骨密度T值与自评绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 中性粒细胞减少 / 血小板减少 / 贫血 / 过敏反应），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 化验与监测时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 初诊基线 / 抗介质稳定期 / 阿伐替尼启动期 / 阿伐替尼维持随访 / 急性发作复查
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张化验单自带参考下限
  ref_high      REAL,            -- 本张化验单自带参考上限
  method        TEXT,            -- ImmunoCAP荧光酶免 / ddPCR数字PCR / 血常规五分类 / 生化速率法 / DXA双能X线 / 自评记录
  org           TEXT,            -- 检验机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、系统性肥大细胞增多症专属临床实体（7） ---------- */

/* 1. 骨髓病理、免疫表型（CD117/CD25/CD2/CD30）、KIT D816V 与 WHO/ICC 亚型及 B/C 发现原话照录 */
CREATE TABLE IF NOT EXISTS sm_pathology (
  id                           INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                  TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date                TEXT,            -- 骨髓活检病理报告日期
  biopsy_site                  TEXT NOT NULL,   -- 如 髂后上棘骨髓活检 + 骨髓涂片
  histology_text               TEXT NOT NULL,   -- 组织学描述原话（见多灶性致密梭形肥大细胞浸润 ≥15 个/簇）
  sm_subtype                   TEXT,            -- ism / ssm / asm / sm_ahn / mcl / unknown
  ihc_cd117_tryptase_text      TEXT,            -- CD117(+)、类胰蛋白酶(+)
  ihc_cd25_cd2_status          TEXT,            -- CD25(+) / CD2(+) 或 CD25(+) / CD2(-)
  kit_d816v_status             TEXT,            -- positive / negative / other_kit_exon / not_tested
  kit_assay_method             TEXT,            -- ddPCR / ASO-qPCR / NGS
  ahn_component_text           TEXT,            -- 伴发血液肿瘤成分原话（SM-AHN 时填写，无则 NULL）
  documented_subtype_text      TEXT,            -- 病历原话照录 WHO/ICC 亚型（如 惰性系统性肥大细胞增多症 ISM），工作台不推算
  documented_b_findings_text   TEXT,            -- 病历原话照录 B 发现（负荷指标，如骨髓肥大细胞 >30%、类胰蛋白酶 >200）
  documented_c_findings_text   TEXT,            -- 病历原话照录 C 发现（器官损伤，如血细胞减少、肝脾肿大伴腹水、溶骨性病变）
  pathology_org                TEXT,
  report_ref                   TEXT,
  is_private                   INTEGER NOT NULL DEFAULT 0,
  ver                          INTEGER NOT NULL DEFAULT 1,
  superseded_by                INTEGER,
  created_on                   TEXT
);

/* 2. 血清类胰蛋白酶与 KIT D816V 分子负荷评估记录 */
CREATE TABLE IF NOT EXISTS kit_tryptase_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- baseline / on_tki_3m / on_tki_6m / on_tki_12m / annual_followup
  sample_source         TEXT,            -- 外周血 / 骨髓液
  tryptase_ng_ml        REAL,            -- 血清基线类胰蛋白酶（ng/mL）
  kit_vaf_pct           REAL,            -- KIT D816V VAF（%）
  bm_mast_cell_pct      REAL,            -- 骨髓活检肥大细胞浸润比例（%，无则 NULL）
  spleen_length_cm      REAL,            -- 腹部超声/CT 脾脏长径（cm，无则 NULL）
  clinical_note_verbatim TEXT,           -- 主诊医生病历原话照录，不自动下疗效结论
  lab_org               TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 治疗历程（阿伐替尼 / 米哚妥林 / 抗介质方案 / 肾上腺素笔应急 / 骨保护治疗，对应一图秀治疗泳道） */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- avapritinib / midostaurin / anti_mediator / epinephrine_rescue / bone_therapy / cladribine / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 阿伐替尼 200mg / H1+H2抗组胺）
  regimen_text     TEXT,              -- 完整方案原话（如 阿伐替尼 200mg qd 口服；PLT<50 暂停并复查）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  daily_dose_mg    REAL,              -- 每日靶向/抗组胺剂量（mg，无则 NULL）
  cycle_count      INTEGER,           -- 随访月数或疗程数
  rescue_note      TEXT,              -- 应急处理/剂量调整备注
  status_text      TEXT,              -- 已完成 / 进行中 / 已调量 / 备存随身
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 过敏诱因、潮红/低血压发作与肾上腺素笔应急日志 */
CREATE TABLE IF NOT EXISTS anaphylaxis_trigger_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  trigger_category     TEXT,            -- 昆虫叮咬 / 温度骤变 / NSAIDs或造影剂 / 酒精或辛辣 / 情绪劳累 / 未知诱因
  flushing_flag        INTEGER DEFAULT 0, -- 皮肤潮红发热（0 否 / 1 是）
  hypotension_syncope  INTEGER DEFAULT 0, -- 低血压/头晕/晕厥（0 否 / 1 是）
  epinephrine_used     INTEGER DEFAULT 0, -- 是否使用肾上腺素自动注射笔（0 否 / 1 是）
  epi_pen_expiry       TEXT,            -- 随身两支肾上腺素笔最近效期（YYYY-MM-DD）
  episode_level        INTEGER,         -- 过敏潮红与介质发作综合自评（0-4，离散节点）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 5. 皮肤色素性荨麻疹/瘙痒与消化道介质症状日志 */
CREATE TABLE IF NOT EXISTS mediator_gi_skin_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  skin_lesion_note     TEXT,            -- 躯干/四肢色素性荨麻疹斑丘疹及 Darier 征变化
  pruritus_flag        INTEGER DEFAULT 0, -- 明显瘙痒（0 否 / 1 是）
  diarrhea_episodes    INTEGER,         -- 当日腹泻次数
  abdominal_pain_flag  INTEGER DEFAULT 0, -- 腹痛或胃酸反流（0 否 / 1 是）
  mediator_med_text    TEXT,            -- 当日抗介质用药原话（西替利嗪/法莫替丁/色甘酸钠等）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 骨质疏松、DXA 骨密度 T 值与骨折预防日志 */
CREATE TABLE IF NOT EXISTS bone_density_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  scanned_on           TEXT NOT NULL,
  lumbar_t_score       REAL,            -- 腰椎 L1-L4 DXA T 值（SD）
  femoral_neck_t_score REAL,            -- 股骨颈 DXA T 值（SD）
  min_t_score          REAL,            -- 最低部位 T 值（对应 BMD_T 指标）
  vitamin_d_ng_ml      REAL,            -- 25-羟维生素 D（ng/mL）
  bone_med_text        TEXT,            -- 骨保护用药原话（如 唑来膦酸 / 阿仑膦酸钠 / 碳酸钙D3）
  fracture_history_note TEXT,           -- 既往脆性骨折或骨痛原话
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. 阿伐替尼/米哚妥林 TKI 安全监测（血小板/水肿/出血警戒/认知）日志 */
CREATE TABLE IF NOT EXISTS tki_safety_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  tki_name_dose        TEXT,            -- 如 阿伐替尼 200mg qd / 阿伐替尼 100mg qd / 米哚妥林 100mg bid
  plt_val              REAL,            -- 同期血小板（×10^9/L）
  periorbital_edema    INTEGER DEFAULT 0, -- 眶周或下肢水肿（0 否 / 1 是）
  bleeding_or_headache INTEGER DEFAULT 0, -- 皮肤瘀斑/鼻出血或突发剧烈头痛警戒（0 否 / 1 是）
  cognitive_note       TEXT,            -- 记忆力/注意力/情绪自述备注
  dose_action_note     TEXT,            -- 医生医嘱调整记录（如 血小板 ≥50 继续原量 / 暂停复查）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / anaphylaxis_fear / skin_image / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 外出过敏恐惧 / 皮肤斑疹社交压力 / 长期服药与家庭照护压力
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 类胰蛋白酶 / KIT VAF / PLT 安全 / 骨密度衍生）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（无判读列，pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 骨髓病理与免疫表型 / KIT_D816V基因报告 / 类胰蛋白酶化验 / 血常规与肝功ALP / DXA骨密度报告
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_pathology_profile ON sm_pathology(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_kit_tryptase_profile ON kit_tryptase_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_anaphylaxis_profile ON anaphylaxis_trigger_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_mediator_profile ON mediator_gi_skin_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_bone_profile ON bone_density_logs(profile_key, scanned_on);
CREATE INDEX IF NOT EXISTS idx_tki_safety_profile ON tki_safety_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
