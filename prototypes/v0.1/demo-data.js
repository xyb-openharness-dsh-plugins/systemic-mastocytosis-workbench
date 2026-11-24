/* 小肥宝 MastPal · 系统性肥大细胞增多症工作台（Systemic Mastocytosis · NCCN #28 / 罕见病 #75）唯一演示种子
 * 0 患者访谈 · 0 临床审核 · 全部为合成示例，仅供工作台结构与交互演示。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-24'

  var METRIC_GROUPS = [
    { key: 'mast_burden', title: '肥大细胞负荷与驱动基因', desc: '血清类胰蛋白酶（TRYPTASE）与 KIT D816V VAF%，评估克隆负荷基线与治疗期变化' },
    { key: 'hematology_cytopenia', title: '血象与 C 发现监测', desc: '中性粒细胞绝对值（ANC）与血小板计数（PLT），靶向药安全与 C 发现重点监测' },
    { key: 'organ_bone', title: '贫血与肝胆骨代谢指标', desc: '血红蛋白（HB）与碱性磷酸酶（ALP），反映骨髓受累与肝胆/骨转换状态' },
    { key: 'bone_symptom', title: '骨密度与过敏潮红自评', desc: '双能 X 线骨密度 T 值（BMD_T）与过敏潮红/介质发作离散自评（0–4 级）' }
  ]

  var METRIC_DEFS = [
    {
      key: 'TRYPTASE',
      title: '血清类胰蛋白酶（TRYPTASE）',
      shortTitle: '类胰蛋白酶',
      category: 'mast_burden',
      catTitle: '肥大细胞负荷与驱动基因',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b86b1b',
      ctcaeTerm: null,
      refNote: '参考区间 <11.4 ng/mL（以化验单为准）；非急性过敏期持续 >20 ng/mL 为常见次要诊断标准参考'
    },
    {
      key: 'KIT_VAF',
      title: 'KIT D816V 突变负荷（VAF）',
      shortTitle: 'KIT VAF%',
      category: 'mast_burden',
      catTitle: '肥大细胞负荷与驱动基因',
      unit: '%',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#c75c3a',
      ctcaeTerm: null,
      refNote: '外周血/骨髓 ddPCR 或高敏 NGS 检出等位基因频率（%），不同检测方法不混折线'
    },
    {
      key: 'ANC',
      title: '中性粒细胞绝对值（ANC）',
      shortTitle: 'ANC 中性粒',
      category: 'hematology_cytopenia',
      catTitle: '血象与 C 发现监测',
      unit: '×10⁹/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2d7d6b',
      ctcaeTerm: '中性粒细胞减少',
      refNote: '参考区间 1.8–6.3 ×10⁹/L；持续 <1.0 需关注 C 发现评估与感染预防'
    },
    {
      key: 'PLT',
      title: '血小板计数（PLT）',
      shortTitle: 'PLT 血小板',
      category: 'hematology_cytopenia',
      catTitle: '血象与 C 发现监测',
      unit: '×10⁹/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#3d8b7d',
      ctcaeTerm: '血小板减少',
      refNote: '参考区间 125–350 ×10⁹/L；阿伐替尼用药期间 PLT <50 ×10⁹/L 需立即联系医生并关注出血警戒'
    },
    {
      key: 'HB',
      title: '血红蛋白（HB）',
      shortTitle: 'HB 血红蛋白',
      category: 'organ_bone',
      catTitle: '贫血与肝胆骨代谢指标',
      unit: 'g/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#7b4f9d',
      ctcaeTerm: '贫血',
      refNote: '参考区间 115–150 g/L（女性）/ 130–175 g/L（男性）；<100 g/L 需关注贫血原因与 C 发现原话'
    },
    {
      key: 'ALP',
      title: '碱性磷酸酶（ALP）',
      shortTitle: 'ALP 碱磷酶',
      category: 'organ_bone',
      catTitle: '贫血与肝胆骨代谢指标',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#9d5c63',
      ctcaeTerm: '碱性磷酸酶升高',
      refNote: '参考区间 45–125 U/L；升高可能与肝胆受累或骨转换活跃相关，解读归主诊医生'
    },
    {
      key: 'BMD_T',
      title: '骨密度 T 值（DXA 最低部位）',
      shortTitle: '骨密度 T 值',
      category: 'bone_symptom',
      catTitle: '骨密度与过敏潮红自评',
      unit: 'SD',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4f6b82',
      ctcaeTerm: '骨质疏松',
      refNote: 'DXA 双能 X 线腰椎/股骨颈最低 T 值（≥-1.0 正常 / -1.0 至 -2.5 骨量减少 / ≤-2.5 骨质疏松参考）'
    },
    {
      key: 'SM_ANAPHYLAXIS_FLUSH',
      title: '过敏潮红与介质发作自评（离散节点）',
      shortTitle: '过敏潮红自评',
      category: 'bone_symptom',
      catTitle: '骨密度与过敏潮红自评',
      unit: '级',
      decimals: 0,
      chartMode: 'discrete_node',
      changeMode: 'abs',
      color: '#d97706',
      ctcaeTerm: '过敏反应 / 潮红',
      refNote: '0–4 级主观离散自评（0 无发作 / 1 轻度皮肤潮红瘙痒 / 2 伴腹泻腹痛 / 3 伴头晕低血压倾向 / 4 曾触发应急救治），仅画离散节点不连线'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-24',
    source: 'ClinicalTrials.gov API v2',
    totalCount: 6,
    note: '离线快照仅供粗筛对照，登记状态未核实，以官方登记页与主诊医生为准'
  }

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT03731260',
      title: 'Avapritinib（阿伐替尼）治疗惰性系统性肥大细胞增多症（ISM）的随机双盲安慰剂对照研究（PIONEER）',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled Phase 2 Study of Avapritinib (BLU-285) in Patients With Indolent Systemic Mastocytosis (PIONEER)',
      conditions: ['Indolent Systemic Mastocytosis', 'Systemic Mastocytosis'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      hasChinaSite: false,
      isMastSpecific: true,
      phase: 'Phase 2',
      purpose: '评估低剂量高选择性 KIT D816V 抑制剂阿伐替尼（25mg qd）联合最佳支持治疗，在经标准抗介质治疗后仍有中重度症状的 ISM 患者中的症状评分改善与类胰蛋白酶下降。',
      route: '口服片剂（阿伐替尼 25mg 每日一次，联合现有 H1/H2 抗组胺等最佳支持治疗）',
      regimenAndKeyCriteria: '方案：Avapritinib 25mg qd + BSC vs 安慰剂 + BSC；关键入排：WHO 确诊 ISM、经 ≥2 种抗介质药物后 ISM-SAF 总症状分 ≥28、血小板 ≥100 ×10⁹/L。'
    },
    {
      nctId: 'NCT05186753',
      title: 'Bezuclastinib（CGT9486）治疗非进展型系统性肥大细胞增多症（ISM/SSM）的多中心研究（SUMMIT）',
      fullTitle: 'A Phase 2 Randomized, Double-Blind, Placebo-Controlled Study of Bezuclastinib (CGT9486) in Patients With Non-Advanced Systemic Mastocytosis (SUMMIT)',
      conditions: ['Non-Advanced Systemic Mastocytosis', 'Indolent Systemic Mastocytosis', 'Smoldering Systemic Mastocytosis'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      hasChinaSite: true,
      isMastSpecific: true,
      phase: 'Phase 2',
      purpose: '评估新一代外周高选择性、低脑穿透 KIT D816V 抑制剂 Bezuclastinib 在非进展型系统性肥大细胞增多症（ISM/SSM）中的症状缓解、类胰蛋白酶与 KIT VAF 下降及安全性。',
      route: '口服片剂（每日一次，联合最佳抗介质支持治疗）',
      regimenAndKeyCriteria: '方案：Bezuclastinib + BSC vs 安慰剂 + BSC；关键入排：确诊 ISM/SSM、持续中重度肥大细胞介质症状、无 C 发现器官损伤。'
    },
    {
      nctId: 'NCT04996875',
      title: 'Bezuclastinib（CGT9486）治疗进展型系统性肥大细胞增多症（AdvSM：ASM/SM-AHN/MCL）开放标签研究（APEX）',
      fullTitle: 'An Open-Label, Phase 2 Study of Bezuclastinib (CGT9486) in Patients With Advanced Systemic Mastocytosis (APEX)',
      conditions: ['Advanced Systemic Mastocytosis', 'Aggressive Systemic Mastocytosis', 'Systemic Mastocytosis With Associated Hematologic Neoplasm', 'Mast Cell Leukemia'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      hasChinaSite: true,
      isMastSpecific: true,
      phase: 'Phase 2',
      purpose: '评估 Bezuclastinib 单药在进展型系统性肥大细胞增多症（ASM、SM-AHN、MCL）患者中的客观缓解率、血清类胰蛋白酶与骨髓肥大细胞负荷清除表现。',
      route: '口服给药（每日一次，连续 28 天为一周期）',
      regimenAndKeyCriteria: '方案：Bezuclastinib 单药；关键入排：确诊 AdvSM（ASM/SM-AHN/MCL）、具备至少 1 项可评估 C 发现、允许既往米哚妥林或阿伐替尼经治队列。'
    },
    {
      nctId: 'NCT05609942',
      title: 'Elenestinib（BLU-263）治疗惰性系统性肥大细胞增多症（ISM）的随机双盲研究（HARBOR）',
      fullTitle: 'A Phase 2/3 Study of Elenestinib (BLU-263) in Patients With Indolent Systemic Mastocytosis (HARBOR)',
      conditions: ['Indolent Systemic Mastocytosis', 'Systemic Mastocytosis'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      hasChinaSite: false,
      isMastSpecific: true,
      phase: 'Phase 2/3',
      purpose: '评估新一代低中枢穿透 KIT D816V 抑制剂 Elenestinib 在 ISM 患者中的长期症状改善、骨密度维持与安全性。',
      route: '口服片剂（每日一次）',
      regimenAndKeyCriteria: '方案：Elenestinib + BSC vs 安慰剂 + BSC；关键入排：确诊 ISM、携带 KIT D816V 突变、基线中重度症状负担。'
    },
    {
      nctId: 'NCT03580655',
      title: 'Avapritinib（阿伐替尼）治疗进展型系统性肥大细胞增多症（AdvSM）的多中心 II 期研究（PATHFINDER）',
      fullTitle: 'An Open-Label, Single-Arm, Phase 2 Study to Evaluate Efficacy and Safety of Avapritinib (BLU-285) in Patients With Advanced Systemic Mastocytosis (PATHFINDER)',
      conditions: ['Advanced Systemic Mastocytosis', 'Aggressive Systemic Mastocytosis', 'Mast Cell Leukemia'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      hasChinaSite: true,
      isMastSpecific: true,
      phase: 'Phase 2',
      purpose: '评估阿伐替尼 200mg 每日一次在进展型 AdvSM（ASM/SM-AHN/MCL）中的缓解深度、KIT D816V 分子学下降与血小板安全管理策略。',
      route: '口服片剂（起始 200mg qd，按血小板与耐受性遵医嘱调量）',
      regimenAndKeyCriteria: '方案：Avapritinib 200mg qd；关键入排：确诊 AdvSM、基线血小板 ≥50 ×10⁹/L（降低颅内出血风险）、ECOG 0–3。'
    },
    {
      nctId: 'NCT06210099',
      title: '健康成年志愿者口服新型 KIT 抑制剂生物等效性与餐后药代动力学研究（I 期健康人群）',
      fullTitle: 'A Phase 1 Study to Evaluate Pharmacokinetics and Food Effect of Oral KIT Inhibitor in Healthy Adult Volunteers',
      conditions: ['Healthy Volunteers'],
      studyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      hasChinaSite: false,
      isMastSpecific: false,
      phase: 'Phase 1',
      purpose: '在健康成年志愿者中评估空腹与高脂餐后的血药浓度曲线与生物利用度，非系统性肥大细胞增多症患者治疗研究。',
      route: '单次口服给药（健康受试者 PK 研究）',
      regimenAndKeyCriteria: '方案：单剂量 PK 交叉试验；关键入排：18–45 岁健康成年志愿者，排除任何血液或肥大细胞疾病患者。'
    }
  ]

  var profiles = [
    {
      id: 'A',
      name: '林知夏',
      ageYears: 38,
      tag: '惰性系统性肥大细胞增多症（ISM）· 刚确诊基线整理',
      headline: '2026-10 骨髓活检确诊 ISM（KIT D816V+，无 B/C 发现）；当前 H1/H2 抗组胺 + 色甘酸钠基础管理，随身配备 2 支肾上腺素笔',
      anchorDate: '2026-10-12',
      anchorLabel: '骨髓病理确诊与 ISM 基线建档日',
      actionPlan: '【病历原话照录】确诊惰性系统性肥大细胞增多症（ISM），未见 B 发现及 C 发现；继续西替利嗪 10mg bid + 法莫替丁 20mg bid + 色甘酸钠口服液餐前服用；随身常备 2 支有效期内肾上腺素自动注射笔并告知家属用法；避免蜜蜂叮咬、含碘造影剂及非必要 NSAIDs；每 3–6 个月复查血清类胰蛋白酶、血常规及肝功 ALP，1 年后复查 DXA 骨密度。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-10-12',
        biopsySite: '右侧髂后上棘骨髓活检 + 骨髓穿刺涂片',
        histologyText: '骨髓穿刺及活检切片见多灶性致密梭形肥大细胞浸润簇（每簇 >15 个细胞，约占骨髓有核细胞 8%），伴轻度嗜酸性粒细胞增多，未见原始细胞增多或伴发髓系肿瘤形态。',
        smSubtype: 'ism',
        smSubtypeLabel: '惰性系统性肥大细胞增多症（ISM）',
        ihcCd117TryptaseText: 'CD117(+)、类胰蛋白酶（Tryptase）强(+)',
        ihcCd25Cd2Status: 'CD25(+)、CD2(+)、CD30(弱+)',
        kitD816vStatus: 'positive',
        kitAssayMethod: 'ddPCR（外周血 + 骨髓液高敏数字 PCR）',
        ahnComponentText: '无（骨髓形态及流式未见相关血液肿瘤成分）',
        documentedSubtypeText: '惰性系统性肥大细胞增多症（ISM，WHO 2022 标准）',
        documentedBFindingsText: '无 B 发现（骨髓肥大细胞浸润 8% <30%，血清基线类胰蛋白酶 42.6 ng/mL <200，无肝脾肿大）',
        documentedCFindingsText: '无 C 发现（血象正常，无肝功能受损或腹水，无溶骨性病变）',
        pathologyOrg: '北京协和医院病理科（模拟）',
        reportRef: 'BM-2026-1012-A'
      },
      kitAssessments: [
        {
          id: 'kit-a1',
          assessedOn: '2026-09-25',
          timepointLabel: 'baseline',
          sampleSource: '外周血',
          tryptaseNgMl: 46.8,
          kitVafPct: 0.42,
          bmMastCellPct: null,
          spleenLengthCm: 10.2,
          clinicalNoteVerbatim: '非过敏发作期外周血类胰蛋白酶持续升高至 46.8 ng/mL，外周血 ddPCR 检出 KIT D816V 突变（VAF 0.42%），建议完善骨髓活检明确分型。',
          labOrg: '北京协和医院检验科（模拟）',
          note: '初诊筛查基线'
        },
        {
          id: 'kit-a2',
          assessedOn: '2026-11-18',
          timepointLabel: 'annual_followup',
          sampleSource: '外周血',
          tryptaseNgMl: 41.2,
          kitVafPct: 0.39,
          bmMastCellPct: 8,
          spleenLengthCm: 10.1,
          clinicalNoteVerbatim: '确诊 ISM 后抗介质维持满 1 月，类胰蛋白酶 41.2 ng/mL 较前平稳，皮肤潮红与腹泻发作频次明显下降，维持现方案随访。',
          labOrg: '北京协和医院检验科（模拟）',
          note: '抗介质稳定期复查'
        }
      ],
      treatments: [
        {
          id: 'tr-a1',
          courseKind: 'anti_mediator',
          title: 'H1+H2 抗组胺 + 色甘酸钠',
          regimenText: '西替利嗪 10mg bid + 法莫替丁 20mg bid + 色甘酸钠 200mg 餐前 30 分钟 tid',
          startDate: '2026-10-14',
          endDate: null,
          dailyDoseMg: 60,
          cycleCount: 1,
          rescueNote: '发作先兆时遵医嘱加服氯雷他定或评估急诊',
          statusText: '进行中',
          org: '北京协和医院血液科（模拟）',
          note: 'ISM 一线基础抗介质控制'
        },
        {
          id: 'tr-a2',
          courseKind: 'epinephrine_rescue',
          title: '肾上腺素笔 2 支随身备存',
          regimenText: 'EpiPen 0.3mg × 2 支随身携带（大腿外侧肌注），有效期至 2027-08-31',
          startDate: '2026-10-14',
          endDate: '2026-10-14',
          dailyDoseMg: 0.3,
          cycleCount: 2,
          rescueNote: '已向配偶演示注射方法与 120 急救流程',
          statusText: '备存随身',
          org: '北京协和医院变态反应科（模拟）',
          note: '应急保命配置'
        }
      ],
      labs: [
        { id: 'la-1', metricKey: 'TRYPTASE', date: '2026-08-20', carePhase: '初诊基线', value: 49.5, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '北京协和医院', note: '首次排查反复潮红' },
        { id: 'la-2', metricKey: 'TRYPTASE', date: '2026-09-25', carePhase: '初诊基线', value: 46.8, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '北京协和医院', note: '骨髓活检前基线' },
        { id: 'la-3', metricKey: 'TRYPTASE', date: '2026-10-25', carePhase: '抗介质稳定期', value: 43.0, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '北京协和医院', note: '规律抗组胺第 2 周' },
        { id: 'la-4', metricKey: 'TRYPTASE', date: '2026-11-18', carePhase: '抗介质稳定期', value: 41.2, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '北京协和医院', note: '基线平稳' },

        { id: 'la-5', metricKey: 'KIT_VAF', date: '2026-09-25', carePhase: '初诊基线', value: 0.42, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '北京协和医院', note: '外周血 KIT D816V 检出' },
        { id: 'la-6', metricKey: 'KIT_VAF', date: '2026-10-12', carePhase: '初诊基线', value: 1.85, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '北京协和医院', note: '骨髓液基线 VAF' },
        { id: 'la-7', metricKey: 'KIT_VAF', date: '2026-11-18', carePhase: '抗介质稳定期', value: 0.39, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '北京协和医院', note: '外周血复查稳定' },

        { id: 'la-8', metricKey: 'ANC', date: '2026-09-25', carePhase: '初诊基线', value: 3.45, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-9', metricKey: 'ANC', date: '2026-10-25', carePhase: '抗介质稳定期', value: 3.62, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-10', metricKey: 'ANC', date: '2026-11-18', carePhase: '抗介质稳定期', value: 3.58, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '北京协和医院' },

        { id: 'la-11', metricKey: 'PLT', date: '2026-09-25', carePhase: '初诊基线', value: 236, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-12', metricKey: 'PLT', date: '2026-10-25', carePhase: '抗介质稳定期', value: 242, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-13', metricKey: 'PLT', date: '2026-11-18', carePhase: '抗介质稳定期', value: 238, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '北京协和医院' },

        { id: 'la-14', metricKey: 'HB', date: '2026-09-25', carePhase: '初诊基线', value: 128, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-15', metricKey: 'HB', date: '2026-10-25', carePhase: '抗介质稳定期', value: 130, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规五分类', org: '北京协和医院' },
        { id: 'la-16', metricKey: 'HB', date: '2026-11-18', carePhase: '抗介质稳定期', value: 131, unit: 'g/L', refLow: 115, refHigh: 150, method: '血常规五分类', org: '北京协和医院' },

        { id: 'la-17', metricKey: 'ALP', date: '2026-09-25', carePhase: '初诊基线', value: 84, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '北京协和医院' },
        { id: 'la-18', metricKey: 'ALP', date: '2026-11-18', carePhase: '抗介质稳定期', value: 80, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '北京协和医院' },

        { id: 'la-19', metricKey: 'BMD_T', date: '2026-10-16', carePhase: '初诊基线', value: -1.6, unit: 'SD', refLow: -1.0, refHigh: 2.0, method: 'DXA双能X线', org: '北京协和医院', note: '腰椎 L1-L4 T 值 -1.6（骨量减少，已补维生素D与钙）' },
        { id: 'la-20', metricKey: 'BMD_T', date: '2026-11-18', carePhase: '抗介质稳定期', value: -1.6, unit: 'SD', refLow: -1.0, refHigh: 2.0, method: 'DXA双能X线', org: '北京协和医院', note: '年度复查前基线锚定' },

        { id: 'la-21', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-09-10', carePhase: '初诊基线', value: 3, unit: '级', method: '自评记录', org: '本人自录', note: '热浴后突发全身潮红伴头晕心悸，急诊补液缓解' },
        { id: 'la-22', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-10-20', carePhase: '抗介质稳定期', value: 2, unit: '级', method: '自评记录', org: '本人自录', note: '劳累后轻度面部潮红与餐后腹痛' },
        { id: 'la-23', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-11-15', carePhase: '抗介质稳定期', value: 1, unit: '级', method: '自评记录', org: '本人自录', note: '仅偶发躯干皮肤瘙痒，无低血压' }
      ],
      anaphylaxisLogs: [
        { id: 'ana-a1', loggedOn: '2026-09-10', triggerCategory: '温度骤变', flushingFlag: 1, hypotensionSyncope: 1, epinephrineUsed: 0, epiPenExpiry: '2027-08-31', episodeLevel: 3, note: '泡温泉水温偏高 10 分钟后出现面部潮红、血压降至 88/54 mmHg，急诊静脉地塞米松+补液缓解' },
        { id: 'ana-a2', loggedOn: '2026-10-20', triggerCategory: '情绪劳累', flushingFlag: 1, hypotensionSyncope: 0, epinephrineUsed: 0, epiPenExpiry: '2027-08-31', episodeLevel: 2, note: '熬夜加班后轻度面部发烫伴上腹隐痛，加服抗组胺后 1 小时缓解' },
        { id: 'ana-a3', loggedOn: '2026-11-15', triggerCategory: '未知诱因', flushingFlag: 1, hypotensionSyncope: 0, epinephrineUsed: 0, epiPenExpiry: '2027-08-31', episodeLevel: 1, note: '轻度皮肤发红瘙痒，无胸闷头晕，两支肾上腺素笔均在有效期内' }
      ],
      mediatorLogs: [
        { id: 'ml-a1', loggedOn: '2026-10-18', skinLesionNote: '躯干及大腿内侧散在红棕色斑丘疹（色素性荨麻疹），摩擦后轻度风团（Darier 征+）', pruritusFlag: 1, diarrheaEpisodes: 2, abdominalPainFlag: 1, mediatorMedText: '西替利嗪 10mg bid + 法莫替丁 20mg bid + 色甘酸钠 tid', note: '开始规律口服色甘酸钠第 4 天' },
        { id: 'ml-a2', loggedOn: '2026-11-16', skinLesionNote: '皮疹颜色较前略淡，瘙痒明显减轻', pruritusFlag: 0, diarrheaEpisodes: 0, abdominalPainFlag: 0, mediatorMedText: '西替利嗪 10mg bid + 法莫替丁 20mg bid + 色甘酸钠 tid', note: '消化道症状基本稳定' }
      ],
      boneDensityLogs: [
        { id: 'bd-a1', scannedOn: '2026-10-16', lumbarTScore: -1.6, femoralNeckTScore: -1.2, minTScore: -1.6, vitaminDNgMl: 21.4, boneMedText: '碳酸钙 D3 600mg qd + 维生素 D3 2000 IU qd', fractureHistoryNote: '无既往脆性骨折史，久坐后偶发腰背酸胀', org: '北京协和医院核医学科（模拟）', note: '基线 DXA 提示骨量减少，已开始补充维D' }
      ],
      tkiSafetyLogs: [
        { id: 'tki-a1', loggedOn: '2026-11-18', tkiNameDose: '未启动 TKI（仅抗介质基础管理）', pltVal: 238, periorbitalEdema: 0, bleedingOrHeadache: 0, cognitiveNote: '无异常', doseActionNote: 'ISM 症状已受控，暂不需启动低剂量阿伐替尼', note: '基线安全记录' }
      ],
      meds: [
        { id: 'med-a1', name: '西替利嗪片（H1 拮抗剂）', schedule: '10 mg 口服，每日 2 次', since: '2026-10-14', note: '控制皮肤瘙痒与潮红' },
        { id: 'med-a2', name: '法莫替丁片（H2 拮抗剂）', schedule: '20 mg 口服，每日 2 次', since: '2026-10-14', note: '抑制胃酸反流与腹痛' },
        { id: 'med-a3', name: '色甘酸钠口服液', schedule: '200 mg 餐前 30 分钟口服，每日 3 次', since: '2026-10-14', note: '稳定肠道肥大细胞膜' },
        { id: 'med-a4', name: '肾上腺素自动注射笔（EpiPen）', schedule: '0.3 mg 应急肌注（常备 2 支，效期 2027-08-31）', since: '2026-10-14', note: '仅严重过敏/低血压应急使用并立即拨打 120' }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: '如果未来需要做增强 CT 或拔牙局麻，术前需要提前几天做激素和抗组胺预处理？', sourceRef: '过敏诱因与麻醉预处理', selectedForExport: true, addedOn: '2026-11-19', answered: false },
        { id: 'vp-a2', itemKind: 'question', content: '腰椎骨密度 T 值 -1.6，目前单纯补钙和维生素 D 是否足够，何时复查 DXA？', sourceRef: '骨密度 BMD_T 衍生', selectedForExport: true, addedOn: '2026-11-20', answered: false }
      ],
      feelings: [
        { id: 'feel-a1', kind: 'anaphylaxis_fear', notedOn: '2026-11-12', topic: '私密心事：外出就餐恐惧', body: '私密心事：每次在外面吃饭都很怕突然过敏晕倒，包里摸到两支肾上腺素笔才稍微安心，暂时不想让公司同事知道这个罕见病。', author: '本人', private: true }
      ],
      reports: [
        { id: 'rep-a1', title: '2026-10-12 骨髓活检与免疫表型病理报告', kind: '骨髓病理与免疫表型', reportedOn: '2026-10-12', sourceState: '原件已登记', keyFinding: '多灶性致密梭形肥大细胞浸润簇（>15个/簇，占 8%），CD117+、Tryptase+、CD25+、CD2+；结合外周血 KIT D816V+，符合惰性系统性肥大细胞增多症（ISM）。', fullText: '【病理原话摘要】右侧髂后上棘骨髓活检见多灶性致密梭形肥大细胞浸润簇（>15 个细胞/簇，占比约 8%）。免疫组化：CD117(+)、类胰蛋白酶(+)、CD25(+)、CD2(+)、CD30(弱+)。分子检测：ddPCR 检出 KIT p.D816V 突变（骨髓 VAF 1.85%，外周血 VAF 0.42%）。未见 B 发现及 C 发现，临床原话归类为 ISM。' },
        { id: 'rep-a2', title: '2026-10-16 DXA 双能 X 线骨密度报告', kind: 'DXA骨密度报告', reportedOn: '2026-10-16', sourceState: '原件已登记', keyFinding: '腰椎 L1-L4 T 值 -1.6 SD，股骨颈 T 值 -1.2 SD，提示骨量减少。', fullText: '【DXA 报告摘录】测量部位：腰椎 L1-L4（T 值 -1.6 SD）、左侧股骨颈（T 值 -1.2 SD）。同期 25-羟维生素 D 21.4 ng/mL。建议规范补充钙剂与维生素 D3 并 1 年后复查。' }
      ],
      docs: [
        { id: 'doc-a1', name: '2026-10-12_骨髓活检及KIT_D816V报告.pdf', docType: '骨髓病理与基因', docDate: '2026-10-12', state: '已核对' },
        { id: 'doc-a2', name: '2026-10-16_DXA骨密度报告.pdf', docType: 'DXA 影像报告', docDate: '2026-10-16', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-a1', name: '北京协和医院（模拟）', dept: '血液内科 / 变态反应科联合随访', contact: '血液科罕见病专病门诊（每周二上午）', ver: 1 }
      ],
      savedTrials: ['NCT05186753', 'NCT05609942']
    },
    {
      id: 'B',
      name: '周明远',
      ageYears: 54,
      tag: '进展型系统性肥大细胞增多症（AdvSM / ASM）· 阿伐替尼长期随访',
      headline: '2025-11 确诊 ASM（伴贫血/血小板减少/脾大 C 发现原话），2025-12 起口服阿伐替尼长期靶向随访，类胰蛋白酶与 KIT VAF 持续下降',
      anchorDate: '2025-12-05',
      anchorLabel: '阿伐替尼（Avapritinib）靶向启动日',
      actionPlan: '【病历原话照录】侵袭性系统性肥大细胞增多症（ASM，伴 C 发现：初诊血红蛋白 94 g/L、血小板 88 ×10⁹/L、脾大 16.5 cm、ALP 268 U/L）；目前阿伐替尼 100mg qd 维持（因治疗第 4 月血小板一度降至 62 ×10⁹/L，医生由 200mg 调整为 100mg qd 后血小板回升稳定在 115–132 ×10⁹/L）；每 4 周复查血常规与肝功 ALP，若血小板 <50 ×10⁹/L 或出现突发剧烈头痛/视物模糊立即停药并急诊；唑来膦酸年度骨保护随访。',
      isDemo: true,
      pathology: {
        specimenDate: '2025-11-18',
        biopsySite: '左侧髂后上棘骨髓活检 + 骨髓流式与二代测序',
        histologyText: '骨髓增生活跃，见大片状及多灶性致密异常梭形肥大细胞浸润（约占骨髓面积 45%），伴网状纤维增生（MF-1 级），正常造血受抑，未见原始髓细胞增多。',
        smSubtype: 'asm',
        smSubtypeLabel: '侵袭性系统性肥大细胞增多症（ASM · AdvSM）',
        ihcCd117TryptaseText: 'CD117强(+)、类胰蛋白酶强(+)',
        ihcCd25Cd2Status: 'CD25(+)、CD2(+)、CD30(+)',
        kitD816vStatus: 'positive',
        kitAssayMethod: '骨髓及外周血 ddPCR + 髓系 68 基因 NGS（SRSF2 野生型、ASXL1 野生型）',
        ahnComponentText: '无明显伴发血液肿瘤（排除 SM-AHN）',
        documentedSubtypeText: '侵袭性系统性肥大细胞增多症（ASM，进展型 AdvSM）',
        documentedBFindingsText: '骨髓肥大细胞浸润 45%（>30%）、基线血清类胰蛋白酶 245 ng/mL（>200）、脾脏显著增大',
        documentedCFindingsText: '【病历原话】初诊伴 C 发现：贫血（HB 94 g/L <100）、血小板减少（PLT 88 ×10⁹/L <100）、ALP 持续升高（268 U/L）及腰椎骨质疏松（T 值 -2.8 SD）',
        pathologyOrg: '中国医学科学院血液病医院（模拟）',
        reportRef: 'BM-2025-1118-B'
      },
      kitAssessments: [
        {
          id: 'kit-b1',
          assessedOn: '2025-11-20',
          timepointLabel: 'baseline',
          sampleSource: '外周血 + 骨髓',
          tryptaseNgMl: 245.0,
          kitVafPct: 18.4,
          bmMastCellPct: 45,
          spleenLengthCm: 16.5,
          clinicalNoteVerbatim: '初诊高负荷 ASM，血清类胰蛋白酶 245 ng/mL，外周血 KIT D816V VAF 18.4%，脾脏肋下可触及（长径 16.5 cm），拟启动阿伐替尼 200mg qd。',
          labOrg: '血研所分子实验室（模拟）',
          note: '靶向治疗前基线'
        },
        {
          id: 'kit-b2',
          assessedOn: '2026-06-10',
          timepointLabel: 'on_tki_6m',
          sampleSource: '外周血',
          tryptaseNgMl: 52.4,
          kitVafPct: 4.15,
          bmMastCellPct: 15,
          spleenLengthCm: 13.2,
          clinicalNoteVerbatim: '阿伐替尼治疗 6 个月，类胰蛋白酶较基线下降 >75%，KIT VAF 降至 4.15%，脾脏缩小至 13.2 cm，血红蛋白与 ALP 恢复。',
          labOrg: '血研所分子实验室（模拟）',
          note: '6 个月中期评估'
        },
        {
          id: 'kit-b3',
          assessedOn: '2026-11-15',
          timepointLabel: 'on_tki_12m',
          sampleSource: '外周血',
          tryptaseNgMl: 24.8,
          kitVafPct: 1.12,
          bmMastCellPct: 5,
          spleenLengthCm: 11.8,
          clinicalNoteVerbatim: '阿伐替尼 100mg qd 维持满 11 个月，类胰蛋白酶 24.8 ng/mL，KIT VAF 1.12%，血小板 126 ×10⁹/L 稳定，继续当前剂量随访。',
          labOrg: '血研所分子实验室（模拟）',
          note: '近期深度随访'
        }
      ],
      treatments: [
        {
          id: 'tr-b1',
          courseKind: 'avapritinib',
          title: '阿伐替尼 200mg 启动期',
          regimenText: 'Avapritinib 200mg qd 空腹口服，每 2 周监测血小板与肝功',
          startDate: '2025-12-05',
          endDate: '2026-04-08',
          dailyDoseMg: 200,
          cycleCount: 4,
          rescueNote: '第 4 月 PLT 降至 62 ×10⁹/L 伴轻度眶周水肿，医生评估减量至 100mg qd',
          statusText: '已调量',
          org: '中国医学科学院血液病医院（模拟）',
          note: 'AdvSM 初始靶向减瘤期'
        },
        {
          id: 'tr-b2',
          courseKind: 'avapritinib',
          title: '阿伐替尼 100mg 维持期',
          regimenText: 'Avapritinib 100mg qd 长期维持口服 + 氯雷他定 10mg qd + 法莫替丁 20mg qd',
          startDate: '2026-04-09',
          endDate: null,
          dailyDoseMg: 100,
          cycleCount: 8,
          rescueNote: '血小板稳定 >110 ×10⁹/L，无出血倾向或认知异常',
          statusText: '进行中',
          org: '中国医学科学院血液病医院（模拟）',
          note: '减量后耐受良好、分子负荷持续下降'
        },
        {
          id: 'tr-b3',
          courseKind: 'bone_therapy',
          title: '唑来膦酸骨保护输注',
          regimenText: '唑来膦酸 5mg 静脉滴注（年度 1 次）+ 钙尔奇 D + 维生素 D3',
          startDate: '2026-01-15',
          endDate: '2026-01-15',
          dailyDoseMg: 5,
          cycleCount: 1,
          rescueNote: '输注前已核对血钙与肾功能',
          statusText: '已完成',
          org: '中国医学科学院血液病医院（模拟）',
          note: '针对腰椎骨质疏松（T 值 -2.8）'
        }
      ],
      labs: [
        { id: 'lb-1', metricKey: 'TRYPTASE', date: '2025-11-20', carePhase: '初诊基线', value: 245.0, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '血研所检验科' },
        { id: 'lb-2', metricKey: 'TRYPTASE', date: '2026-02-10', carePhase: '阿伐替尼启动期', value: 118.5, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '血研所检验科' },
        { id: 'lb-3', metricKey: 'TRYPTASE', date: '2026-06-10', carePhase: '阿伐替尼维持随访', value: 52.4, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '血研所检验科' },
        { id: 'lb-4', metricKey: 'TRYPTASE', date: '2026-09-05', carePhase: '阿伐替尼维持随访', value: 33.2, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '血研所检验科' },
        { id: 'lb-5', metricKey: 'TRYPTASE', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 24.8, unit: 'ng/mL', refLow: 0, refHigh: 11.4, method: 'ImmunoCAP荧光酶免', org: '血研所检验科' },

        { id: 'lb-6', metricKey: 'KIT_VAF', date: '2025-11-20', carePhase: '初诊基线', value: 18.4, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '血研所分子实验室' },
        { id: 'lb-7', metricKey: 'KIT_VAF', date: '2026-03-01', carePhase: '阿伐替尼启动期', value: 9.2, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '血研所分子实验室' },
        { id: 'lb-8', metricKey: 'KIT_VAF', date: '2026-06-10', carePhase: '阿伐替尼维持随访', value: 4.15, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '血研所分子实验室' },
        { id: 'lb-9', metricKey: 'KIT_VAF', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 1.12, unit: '%', refLow: 0, refHigh: 0.01, method: 'ddPCR数字PCR', org: '血研所分子实验室' },

        { id: 'lb-10', metricKey: 'ANC', date: '2025-11-20', carePhase: '初诊基线', value: 1.42, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-11', metricKey: 'ANC', date: '2026-04-02', carePhase: '阿伐替尼启动期', value: 1.25, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-12', metricKey: 'ANC', date: '2026-07-18', carePhase: '阿伐替尼维持随访', value: 2.38, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-13', metricKey: 'ANC', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 2.86, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血常规五分类', org: '血研所检验科' },

        { id: 'lb-14', metricKey: 'PLT', date: '2025-11-20', carePhase: '初诊基线', value: 88, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '血研所检验科', note: '初诊 C 发现血小板偏低' },
        { id: 'lb-15', metricKey: 'PLT', date: '2026-04-02', carePhase: '阿伐替尼启动期', value: 62, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '血研所检验科', note: '200mg 期低谷，随后遵医嘱减至 100mg' },
        { id: 'lb-16', metricKey: 'PLT', date: '2026-06-10', carePhase: '阿伐替尼维持随访', value: 108, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-17', metricKey: 'PLT', date: '2026-09-05', carePhase: '阿伐替尼维持随访', value: 121, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-18', metricKey: 'PLT', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 126, unit: '×10⁹/L', refLow: 125, refHigh: 350, method: '血常规五分类', org: '血研所检验科' },

        { id: 'lb-19', metricKey: 'HB', date: '2025-11-20', carePhase: '初诊基线', value: 94, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-20', metricKey: 'HB', date: '2026-04-02', carePhase: '阿伐替尼启动期', value: 109, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-21', metricKey: 'HB', date: '2026-07-18', carePhase: '阿伐替尼维持随访', value: 122, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规五分类', org: '血研所检验科' },
        { id: 'lb-22', metricKey: 'HB', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 132, unit: 'g/L', refLow: 130, refHigh: 175, method: '血常规五分类', org: '血研所检验科' },

        { id: 'lb-23', metricKey: 'ALP', date: '2025-11-20', carePhase: '初诊基线', value: 268, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '血研所检验科' },
        { id: 'lb-24', metricKey: 'ALP', date: '2026-03-01', carePhase: '阿伐替尼启动期', value: 178, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '血研所检验科' },
        { id: 'lb-25', metricKey: 'ALP', date: '2026-06-10', carePhase: '阿伐替尼维持随访', value: 124, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '血研所检验科' },
        { id: 'lb-26', metricKey: 'ALP', date: '2026-11-15', carePhase: '阿伐替尼维持随访', value: 98, unit: 'U/L', refLow: 45, refHigh: 125, method: '生化速率法', org: '血研所检验科' },

        { id: 'lb-27', metricKey: 'BMD_T', date: '2025-12-01', carePhase: '初诊基线', value: -2.8, unit: 'SD', refLow: -1.0, refHigh: 2.0, method: 'DXA双能X线', org: '血研所核医学科', note: '腰椎骨质疏松基线' },
        { id: 'lb-28', metricKey: 'BMD_T', date: '2026-11-10', carePhase: '阿伐替尼维持随访', value: -2.3, unit: 'SD', refLow: -1.0, refHigh: 2.0, method: 'DXA双能X线', org: '血研所核医学科', note: '唑来膦酸 + 靶向 1 年后较前改善' },

        { id: 'lb-29', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2025-11-22', carePhase: '初诊基线', value: 3, unit: '级', method: '自评记录', org: '本人自录', note: '频繁潮红、腹泻及乏力' },
        { id: 'lb-30', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-03-15', carePhase: '阿伐替尼启动期', value: 2, unit: '级', method: '自评记录', org: '本人自录', note: '潮红明显减少，偶发餐后腹胀' },
        { id: 'lb-31', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-07-20', carePhase: '阿伐替尼维持随访', value: 1, unit: '级', method: '自评记录', org: '本人自录', note: '仅偶有轻度皮肤瘙痒' },
        { id: 'lb-32', metricKey: 'SM_ANAPHYLAXIS_FLUSH', date: '2026-11-14', carePhase: '阿伐替尼维持随访', value: 0, unit: '级', method: '自评记录', org: '本人自录', note: '近 1 月无明显潮红或腹泻发作' }
      ],
      anaphylaxisLogs: [
        { id: 'ana-b1', loggedOn: '2025-11-22', triggerCategory: '酒精或辛辣', flushingFlag: 1, hypotensionSyncope: 1, epinephrineUsed: 0, epiPenExpiry: '2027-05-31', episodeLevel: 3, note: '确诊前少量饮酒后全身潮红、大汗、头晕，急诊对症处理后彻底戒酒' },
        { id: 'ana-b2', loggedOn: '2026-11-14', triggerCategory: '无发作核对', flushingFlag: 0, hypotensionSyncope: 0, epinephrineUsed: 0, epiPenExpiry: '2027-05-31', episodeLevel: 0, note: '例行核对随身两支肾上腺素笔效期正常、药液清亮' }
      ],
      mediatorLogs: [
        { id: 'ml-b1', loggedOn: '2026-04-12', skinLesionNote: '前胸色素性荨麻疹斑疹已明显变浅', pruritusFlag: 1, diarrheaEpisodes: 1, abdominalPainFlag: 0, mediatorMedText: '氯雷他定 10mg qd + 法莫替丁 20mg qd', note: '阿伐替尼调量 100mg 后首周' },
        { id: 'ml-b2', loggedOn: '2026-11-14', skinLesionNote: '皮疹基本消退，无明显瘙痒', pruritusFlag: 0, diarrheaEpisodes: 0, abdominalPainFlag: 0, mediatorMedText: '氯雷他定 10mg qd', note: '生活质量明显改善' }
      ],
      boneDensityLogs: [
        { id: 'bd-b1', scannedOn: '2025-12-01', lumbarTScore: -2.8, femoralNeckTScore: -2.1, minTScore: -2.8, vitaminDNgMl: 16.5, boneMedText: '计划唑来膦酸 5mg 输注 + 碳酸钙D3', fractureHistoryNote: '初诊腰背痛，MRI 未见压缩骨折', org: '血研所核医学科（模拟）', note: '初诊骨质疏松基线' },
        { id: 'bd-b2', scannedOn: '2026-11-10', lumbarTScore: -2.3, femoralNeckTScore: -1.9, minTScore: -2.3, vitaminDNgMl: 34.2, boneMedText: '碳酸钙 D3 600mg qd + 维生素 D3 2000 IU qd', fractureHistoryNote: '无新发骨折，腰背痛缓解', org: '血研所核医学科（模拟）', note: '1 年复查 T 值较基线 +0.5 SD' }
      ],
      tkiSafetyLogs: [
        { id: 'tki-b1', loggedOn: '2026-04-02', tkiNameDose: '阿伐替尼 200mg qd', pltVal: 62, periorbitalEdema: 1, bleedingOrHeadache: 0, cognitiveNote: '偶感午后注意力略分散，无记忆障碍或意识模糊', doseActionNote: '医生评估由 200mg qd 调整为 100mg qd，2 周后复查血小板', note: '主动预防 PLT <50 风险' },
        { id: 'tki-b2', loggedOn: '2026-11-15', tkiNameDose: '阿伐替尼 100mg qd', pltVal: 126, periorbitalEdema: 0, bleedingOrHeadache: 0, cognitiveNote: '记忆力与日常工作正常，无头痛或瘀斑', doseActionNote: '血小板安全达标，继续 100mg qd 维持', note: '耐受性良好' }
      ],
      meds: [
        { id: 'med-b1', name: '阿伐替尼片（Avapritinib）', schedule: '100 mg 空腹口服，每日 1 次', since: '2026-04-09', note: '原 200mg qd，因 PLT 下降按医嘱调整为 100mg 维持' },
        { id: 'med-b2', name: '氯雷他定片（H1 拮抗剂）', schedule: '10 mg 口服，每日 1 次', since: '2025-12-05', note: '基础抗介质维持' },
        { id: 'med-b3', name: '碳酸钙 D3 + 维生素 D3', schedule: '每日 1 次餐中口服', since: '2025-12-10', note: '配合年度唑来膦酸骨保护' }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: '目前类胰蛋白酶已降至 24.8 ng/mL、KIT VAF 1.12%，明年是否需要复查骨髓活检评估深度缓解？', sourceRef: '类胰蛋白酶与 KIT VAF 衍生', selectedForExport: true, addedOn: '2026-11-18', answered: false },
        { id: 'vp-b2', itemKind: 'question', content: '腰椎骨密度 T 值已从 -2.8 改善到 -2.3，明年 1 月是否继续第二次唑来膦酸输注？', sourceRef: '骨密度 BMD_T 衍生', selectedForExport: true, addedOn: '2026-11-19', answered: false }
      ],
      feelings: [
        { id: 'feel-b1', kind: 'feel', notedOn: '2026-11-08', topic: '私密心事：担心血小板再次掉下去', body: '私密心事：每次抽血等血小板结果都很紧张，害怕再次掉到 50 以下影响后续随访，也暂时不想让公司同事知道我在长期吃靶向药。', author: '本人', private: true }
      ],
      reports: [
        { id: 'rep-b1', title: '2025-11-18 骨髓活检与 NGS 分子报告（AdvSM/ASM）', kind: '骨髓病理与免疫表型', reportedOn: '2025-11-18', sourceState: '原件已登记', keyFinding: '骨髓肥大细胞浸润 45%，CD117+/Tryptase+/CD25+/CD2+，KIT D816V VAF 18.4%，伴 C 发现（贫血/血小板减少/ALP 升高）。', fullText: '【病理原话摘要】左侧髂后上棘骨髓活检见大片致密异常梭形肥大细胞浸润（约 45%），网状纤维 MF-1 级。免疫组化 CD117+、Tryptase+、CD25+、CD2+、CD30+。ddPCR 检出 KIT D816V VAF 18.4%，SRSF2/ASXL1/RUNX1 均野生型。临床结合 C 发现确诊 ASM。' },
        { id: 'rep-b2', title: '2026-11-15 阿伐替尼 11 月复查分子与血象汇总', kind: 'KIT_D816V基因报告', reportedOn: '2026-11-15', sourceState: '原件已登记', keyFinding: '类胰蛋白酶 24.8 ng/mL，外周血 KIT VAF 1.12%，PLT 126 ×10⁹/L，HB 132 g/L，ALP 98 U/L。', fullText: '【复查汇总】阿伐替尼 100mg qd 维持期，血清类胰蛋白酶 24.8 ng/mL（基线 245），外周血 KIT D816V VAF 1.12%（基线 18.4%），血常规及肝功 ALP 均恢复至安全区间。' }
      ],
      docs: [
        { id: 'doc-b1', name: '2025-11-18_ASM骨髓活检与NGS报告.pdf', docType: '骨髓病理与基因', docDate: '2025-11-18', state: '已核对' },
        { id: 'doc-b2', name: '2026-11-15_阿伐替尼随访血象与KIT_VAF.pdf', docType: '基因与血象报告', docDate: '2026-11-15', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-b1', name: '中国医学科学院血液病医院（模拟）', dept: 'MDS 与骨髓增殖性肿瘤诊疗中心', contact: '血液专病随访门诊', ver: 1 }
      ],
      savedTrials: ['NCT04996875', 'NCT03580655']
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
