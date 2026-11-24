/* 36 号 · 疾病概要（系统性肥大细胞增多症 Systemic Mastocytosis · 小肥宝 MastPal · NCCN #28 / 罕见病 #75）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '系统性肥大细胞增多症（Systemic Mastocytosis · ICD-10: D47.02 / C96.21）',
  brand: '小肥宝 MastPal',
  updated: '2026-11-24',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '系统性肥大细胞增多症（SM）是一类以克隆性异常肥大细胞在骨髓及皮肤、肝脾、胃肠道、骨骼等骨髓外器官异常增殖浸润为特征的罕见髓系肿瘤，超过 90% 的成人患者携带 KIT 基因 D816V 激活突变。',
      points: [
        'WHO / ICC 亚型谱：临床主要分为非进展型——惰性系统性肥大细胞增多症（ISM）、骨髓肥大细胞增多症（BMM）、冒烟型（SSM），以及进展型（AdvSM）——侵袭性系统性肥大细胞增多症（ASM）、伴相关血液肿瘤（SM-AHN）和肥大细胞白血病（MCL）。',
        'B 发现与 C 发现原话照录：医生在分型评估时会结合 B 发现（反映高肥大细胞负荷，如骨髓肥大细胞浸润 >30%、血清基线类胰蛋白酶 >200 ng/mL、器官肿大但无功能受损）与 C 发现（肥大细胞浸润所致器官功能损伤，如血细胞减少、肝脾肿大伴腹水、溶骨性病变）。本工作台仅照录病历原文，绝不系统推算。',
        '介质释放与过敏风险：异常肥大细胞脱颗粒可释放组胺、类胰蛋白酶等介质，引发皮肤潮红、色素性荨麻疹、瘙痒、腹泻腹痛、骨质疏松甚至危及生命的过敏性休克（Anaphylaxis）。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Systemic Mastocytosis (NCCN #28)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490',
          note: '官方入口（需注册访问原件）'
        },
        {
          org: 'WHO Classification of Haematolymphoid Tumours',
          doc: 'Systemic Mastocytosis Diagnostic Criteria & Subtypes (5th Ed.)',
          version: '2022–2026',
          original: false,
          secondaryUrl: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/systemic-mastocytosis',
          note: '公开词条与亚型定义参考'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有数值解读与治疗决策均归主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Systemic Mastocytosis Guidelines (#28)', '公开条目', { url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐 ISM/SSM/ASM/SM-AHN/MCL 分型原话、阿伐替尼/米哚妥林与抗介质随访框架'],
          ['国家卫健委', '中国罕见病目录（系统性肥大细胞增多症 #75）', '公开目录', { nolink: true, text: '公开目录口径已核', note: '对齐国内罕见病多学科随访与复诊资料整理口径' }, '辅助患者归集骨髓病理、KIT D816V 与类胰蛋白酶复诊记录'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '血小板减少（PLT）、中性粒细胞减少（ANC）、贫血（HB）与过敏反应对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照', '2026-11-24', { url: 'https://clinicaltrials.gov/search?cond=Systemic%20Mastocytosis', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Systemic Mastocytosis Guidelines (#28)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490',
        rationale: '严格按照 NCCN 系统性肥大细胞增多症指南的诱因规避与抗介质基础管理、靶向 KIT D816V 治疗及骨质/血象随访顺序呈现，不作个体排序推荐。'
      },
      intro: '系统性肥大细胞增多症的现代管理围绕「规避诱因与应急保命」「抗介质对症控制」「高选择性 KIT D816V 抑制剂靶向治疗」及「骨骼与血象安全监测」四大维度展开。',
      points: [
        '基础抗介质与应急管理：所有 SM 患者均需识别个人触发诱因（如膜翅目昆虫叮咬、温度骤变、部分 NSAIDs/含碘造影剂/麻醉剂等），日常由医生制定 H1/H2 受体拮抗剂、色甘酸钠或白三烯拮抗剂方案，并常建议随身配备 2 支有效期内肾上腺素自动注射笔（Epinephrine Auto-Injector）。',
        '靶向与减瘤治疗：针对进展型 AdvSM（ASM/SM-AHN/MCL）及部分中重度症状的 ISM，高选择性 KIT D816V 抑制剂阿伐替尼（Avapritinib，AdvSM 常见起始 200mg qd，ISM 常见低剂量 25mg qd）与多靶点 TKI 米哚妥林（Midostaurin）已成为核心靶向选项；用药期间需密切随访血小板（PLT <50 ×10⁹/L 需警惕颅内出血风险并遵医嘱停药/减量）。',
        '4 组 8 项核心监测：负荷与驱动基因（TRYPTASE、KIT_VAF）、血象 C 发现（ANC、PLT）、贫血与肝胆（HB、ALP）、骨密度与过敏自评（BMD_T、SM_ANAPHYLAXIS_FLUSH 离散节点），帮助患者结构化准备每次复诊。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体治疗方案、剂量调整与应急预案需要问你的医生。'
      ],
      sources: [
        {
          org: 'NCCN',
          doc: 'Systemic Mastocytosis Guidelines (#28)',
          version: '2025–2026',
          original: false,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490',
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1490',
          note: 'ISM 与 AdvSM 分层管理、阿伐替尼/米哚妥林与抗介质管理框架'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期随访专护',
      intro: '近年系统性肥大细胞增多症研究聚焦新一代高选择性、低中枢渗透性的 KIT D816V 抑制剂（如 Bezuclastinib、Elenestinib）以及在 ISM/SSM 患者中长期改善介质症状与骨密度的真实世界随访。',
      points: [
        '新一代 KIT D816V 抑制剂：多项国际多中心研究正评估 Bezuclastinib（CGT9486）与 Elenestinib（BLU-263）在非进展型 ISM/SSM 与进展型 AdvSM 中的负荷下降（类胰蛋白酶与 KIT VAF）及安全性表现。',
        '骨骼健康与长期监测：SM 患者即便在惰性期（ISM）亦存在较高的骨量减少与脆性骨折风险，指南常建议定期复查双能 X 线骨密度（DXA T 值）及 25-羟维生素 D，必要时由医生评估双膦酸盐干预。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Systemic Mastocytosis Interventional Studies Snapshot',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Systemic%20Mastocytosis',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
