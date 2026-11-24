/* 小肥宝 MastPal · 系统性肥大细胞增多症（Systemic Mastocytosis · NCCN #28 / 罕见病 #75）交互工作台
 * 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * 分类/主观自评（过敏潮红与介质发作分级 SM_ANAPHYLAXIS_FLUSH）在一图秀仅画离散节点不连线；
 * 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、导出、AI 上下文三出口代码级隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts']],
    ['metrics', '检查与指标', ['cards', 'table', 'manage']],
    ['timeline', '病情一图秀', ['chart', 'tracks']],
    ['treatment', '治疗历程', ['pathology', 'kit_burden', 'regimen_plan']],
    ['care', '专护与应急随访', ['anaphylaxis_triggers', 'mediator_gi_skin', 'bone_density', 'avapritinib_safety']],
    ['trials', '临床试验', ['match', 'search', 'saved']],
    ['records', '资料与化验', ['docs', 'mineru', 'candidates']],
    ['visits', '复诊与私密', ['prep', 'feelings', 'hospitals']],
    ['settings', '全局设置', ['workspace', 'mineru', 'snapshot']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '最近变化与门诊三件事',
    cards: '4 组 8 项翻转卡',
    table: '完整化验明细表',
    manage: '录入与指标管理',
    chart: '多指标一图秀',
    tracks: '过敏潮红与介质发作轨',
    pathology: 'SM 亚型/骨髓病理与 B/C 发现原话',
    kit_burden: 'KIT D816V 负荷与类胰蛋白酶基线',
    regimen_plan: '阿伐替尼/米哚妥林/抗介质方案与行动计划',
    anaphylaxis_triggers: '过敏诱因/潮红与肾上腺素笔应急',
    mediator_gi_skin: '皮肤色素性荨麻疹与消化道介质日志',
    bone_density: '骨质疏松/骨密度 T 值与骨折预防',
    avapritinib_safety: 'TKI 血小板/出血/水肿与认知安全随访',
    match: '档案匹配与三档分层',
    search: '全库快照检索',
    saved: '已收藏试验',
    docs: '资料库与报告原文',
    mineru: 'MinerU 文档解析',
    candidates: '待核对候选队列',
    prep: '复诊问题与导出',
    feelings: '私密记录区',
    hospitals: '就诊医院信息',
    workspace: '本机安全资料目录',
    snapshot: '临床试验快照状态'
  }

  /* 全量叶子路由清单（供 scripts/check-probe-coverage.mjs 校验） */
  var ROUTES = [
    'dashboard/overview',
    'dashboard/alerts',
    'metrics/cards',
    'metrics/table',
    'metrics/manage',
    'timeline/chart',
    'timeline/tracks',
    'treatment/pathology',
    'treatment/kit_burden',
    'treatment/regimen_plan',
    'care/anaphylaxis_triggers',
    'care/mediator_gi_skin',
    'care/bone_density',
    'care/avapritinib_safety',
    'trials/match',
    'trials/search',
    'trials/saved',
    'records/docs',
    'records/mineru',
    'records/candidates',
    'visits/prep',
    'visits/feelings',
    'visits/hospitals',
    'settings/workspace',
    'settings/mineru',
    'settings/snapshot'
  ]

  var $ = function (s, root) { return (root || document).querySelector(s) }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec === 0 ? String(Math.round(n)) : n.toFixed(dec == null ? 1 : dec)
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00')
    var b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  /* 三出口私密隔离唯一过滤函数（看板摘要 / 复诊导出 / AI 上下文共用） */
  function filterPublicRecords(rows) {
    return (rows || []).filter(function (row) {
      return !row.private && !row.is_private
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [
      prof.feelings, prof.labs, prof.anaphylaxisLogs, prof.mediatorLogs,
      prof.boneDensityLogs, prof.tkiSafetyLogs, prof.visitPrep, prof.reports, prof.docs
    ]
    var n = 0
    buckets.forEach(function (list) {
      (list || []).forEach(function (item) {
        if (item && (item.private || item.is_private)) n++
      })
    })
    return n
  }

  var HOME_EXACT_RE = /^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i
  var FORBIDDEN_DIR_RE = /((Desktop|桌面)$|(Downloads?|下载(夹)?)$|^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/))/i
  function isForbiddenDir(dir) {
    var clean = String(dir || '').trim()
    if (!clean) return true
    return HOME_EXACT_RE.test(clean) || FORBIDDEN_DIR_RE.test(clean)
  }

  var state = {
    profileId: '',
    page: 'dashboard',
    sub: {},
    theme: 'healing-paper',
    largeFont: false,
    range: 'all',
    zoom: 100,
    sel: ['TRYPTASE', 'KIT_VAF', 'PLT'],
    showEpisodes: true,
    flipped: {},
    pinnedPoint: null,
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null,
    trialSnapshotTotal: null,
    dataRoot: '',
    mineruConfigured: false,
    mineruMasked: '',
    mineruJobs: [],
    mineruCandidates: [
      { id: 'cand-1', target: 'lab', metricKey: 'TRYPTASE', date: '2026-11-22', value: 23.4, unit: 'ng/mL', source: '类胰蛋白酶检验单.pdf', note: '待人工核对后写入本机库' },
      { id: 'cand-2', target: 'lab', metricKey: 'PLT', date: '2026-11-22', value: 128, unit: '×10⁹/L', source: '血常规复查单.pdf', note: '待核对阿伐替尼安全血小板' }
    ]
  }

  function data() { return global.DEMO_DATA || { TODAY: '2026-11-24', METRIC_GROUPS: [], METRIC_DEFS: [], TRIAL_SAMPLES: [], profiles: [] } }
  function profiles() { return data().profiles || [] }
  function curProfile() {
    var list = profiles()
    return list.find(function (p) { return p.id === state.profileId }) || list[0] || null
  }
  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricByKey(k) { return metricDefs().find(function (m) { return m.key === k }) || null }
  function curSub(pageId) {
    var p = PAGES.find(function (x) { return x[0] === pageId }) || PAGES[0]
    var subs = p[2]
    var s = state.sub[p[0]]
    return subs.indexOf(s) >= 0 ? s : subs[0]
  }

  function apiUrl(path) {
    var base = global.MAST_API_BASE || ''
    return base + path
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('visible')
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { el.classList.remove('visible') }, 2600)
  }

  function sendDraftToAgent(text) {
    var payload = { type: 'mast:agent-draft', text: String(text || '').trim() }
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*')
      }
    } catch (_) {}
    var inp = $('#agent-input')
    if (inp) {
      inp.value = payload.text
      var pane = $('#agent-pane')
      if (pane && pane.classList.contains('collapsed')) pane.classList.remove('collapsed')
      inp.focus()
    }
    toast('已填入 AI 对话草稿框（只填不自动发送，已剔除私密记录）')
  }

  function labsFor(prof, key, rangeKey) {
    var list = filterPublicRecords(prof && prof.labs).filter(function (l) {
      return l.metricKey === key && l.date
    }).sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date))
    })
    if (!rangeKey || rangeKey === 'all' || !list.length) return list
    var end = Date.parse((data().TODAY || '2026-11-24') + 'T00:00:00')
    var days = rangeKey === '3m' ? 92 : rangeKey === '6m' ? 185 : 366
    return list.filter(function (l) {
      var t = Date.parse(l.date + 'T00:00:00')
      return isFinite(t) && (end - t) / 86400000 <= days
    })
  }

  function smoothPath(pts) {
    if (!pts || !pts.length) return ''
    if (pts.length === 1) return ''
    if (pts.length === 2) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1) + ' L ' + pts[1].x.toFixed(1) + ' ' + pts[1].y.toFixed(1)
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[i + 2] || p2
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    if (!sel) return
    var list = profiles()
    var p = curProfile()
    if (!state.profileId && p) state.profileId = p.id
    sel.innerHTML = list.map(function (item) {
      var mark = item.isDemo ? '' : '（真实）'
      return '<option value="' + esc(item.id) + '"' + (item.id === state.profileId ? ' selected' : '') + '>' + esc(item.name) + mark + '</option>'
    }).join('')
    if (meta && p) {
      meta.textContent = (p.tag || '个人随访档案') + (p.ageYears ? ' · ' + p.ageYears + '岁' : '')
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p, idx) {
      var active = p[0] === state.page
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(p[0]) + '" aria-current="' + (active ? 'page' : 'false') + '">' +
        '<span class="nav-num">' + (idx + 1) + '</span>' +
        '<span>' + esc(p[1]) + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var p = PAGES.find(function (x) { return x[0] === state.page }) || PAGES[0]
    var sub = curSub(p[0])
    var t = $('#page-title')
    var s = $('#page-sub')
    if (t) t.textContent = p[1]
    if (s) s.textContent = SUB_LABELS[sub] || sub
    var bar = $('#subtabs')
    if (bar) {
      bar.innerHTML = p[2].map(function (sid) {
        var active = sid === sub
        return '<button type="button" role="tab" aria-selected="' + active + '" class="subtab' + (active ? ' active' : '') + '" data-sub="' + esc(sid) + '">' + esc(SUB_LABELS[sid] || sid) + '</button>'
      }).join('')
    }
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'PLT') {
      badge = latest.value >= 100 ? '<span class="tag ok">PLT ≥100</span>' : (latest.value >= 50 ? '<span class="tag warn">PLT 50–99 关注</span>' : '<span class="tag warn">PLT &lt;50 警戒</span>')
    } else if (latest && def.key === 'BMD_T') {
      badge = latest.value > -1.0 ? '<span class="tag ok">T 值正常</span>' : (latest.value > -2.5 ? '<span class="tag warn">骨量减少参考</span>' : '<span class="tag warn">T≤-2.5 关注</span>')
    } else if (latest && def.key === 'TRYPTASE') {
      badge = latest.value <= 20 ? '<span class="tag ok">≤20 ng/mL</span>' : '<span class="tag">&gt;20 基线随访</span>'
    } else if (def.chartMode === 'discrete_node') {
      badge = '<span class="tag">离散自评节点</span>'
    }

    var spark = ''
    if (rows.length >= 2 && def.chartMode !== 'discrete_node') {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 12 + (i / (rows.length - 1)) * 156
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(def.shortTitle) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refNote) + (def.ctcaeTerm ? ' · ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-24'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var publicLabs = filterPublicRecords(prof.labs)
    var tryptase = labsFor(prof, 'TRYPTASE', 'all').pop()
    var kitVaf = labsFor(prof, 'KIT_VAF', 'all').pop()
    var plt = labsFor(prof, 'PLT', 'all').pop()
    var bmd = labsFor(prof, 'BMD_T', 'all').pop()
    var pt = prof.pathology || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answered })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>最近变化与门诊三件事</h2><p>仅汇总非私密客观记录，解读与方案调整归主诊医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>WHO / ICC 亚型原话</span><strong>' + esc(pt.documentedSubtypeText || '待补充') + '</strong><small>病历原文照录 · 系统不推算</small></div>' +
          '<div class="stat-box"><span>类胰蛋白酶 / KIT VAF</span><strong>' + (tryptase ? fmtNum(tryptase.value, 1) + ' ng/mL' : '—') + '</strong><small>KIT VAF: ' + (kitVaf ? fmtNum(kitVaf.value, 2) + '%' : '—') + '</small></div>' +
          '<div class="stat-box"><span>血小板与骨密度</span><strong>' + (plt ? fmtNum(plt.value, 0) + ' ×10⁹/L' : '—') + '</strong><small>DXA T 值: ' + (bmd ? fmtNum(bmd.value, 1) + ' SD' : '—') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (v) {
          return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var cards = ['TRYPTASE', 'KIT_VAF', 'PLT', 'BMD_T'].map(function (k) {
      var def = metricByKey(k)
      return def ? metricCardHtml(prof, def) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="pill-tag">' + esc(pt.smSubtypeLabel || '系统性肥大细胞增多症随访') + '</span>' +
          '<h2>' + esc(prof.name) + ' · ' + esc(prof.tag || '个人随访档案') + '</h2>' +
          '<p class="hero-lead">' + esc(prof.headline || '已建立本机随访档案，可录入类胰蛋白酶、KIT VAF、血象骨密度与治疗事件。') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录化验</button>' +
          '<button type="button" class="btn-ghost" data-open="report">查看骨髓病理</button>' +
          '<button type="button" class="btn-ghost" data-open="labs">化验明细</button>' +
          '<button type="button" class="btn-ghost" data-open="chart">全屏一图秀</button>' +
          '<button type="button" class="btn-ghost" data-action="go-page" data-to="timeline">查看一图秀</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="stat-box"><span>距离' + esc(prof.anchorLabel || '建档锚点') + '</span><strong>' + (anchorDays != null ? anchorDays + ' 天' : '—') + '</strong><small>' + esc(prof.anchorDate || '未设锚点') + '</small></div>' +
        '<div class="stat-box"><span>公开化验条数</span><strong>' + publicLabs.length + ' 条</strong><small>私密记录已隔离（' + privCount + ' 条）</small></div>' +
        '<div class="stat-box"><span>类胰蛋白酶 / PLT</span><strong>' + (tryptase ? fmtNum(tryptase.value, 1) + ' / ' : '— / ') + (plt ? fmtNum(plt.value, 0) : '—') + '</strong><small>ng/mL · ×10⁹/L 安全监测</small></div>' +
        '<div class="stat-box"><span>已收藏试验</span><strong>' + (prof.savedTrials || []).length + ' 项</strong><small>登记状态未核实</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card"><div class="card-head"><div><h2>核心 4 项快速状态卡（点击可 3D 翻转）</h2><p>完整 4 组 8 项请在「检查与指标」查看</p></div>' +
    '<button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 8 项 →</button></div>' +
    '<div class="cards-grid">' + cards + '</div></section>'
  }

  function renderMetrics(prof, sub) {
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''))
      })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>完整化验与监测明细表</h2><p>仅显示公开记录；不同 carePhase / method / org 不跨组合并</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入新化验</button></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>分轨阶段</th><th>方法/机构</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var def = metricByKey(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td>' + esc(def ? def.shortTitle : r.metricKey) + '</td><td><b>' + fmtNum(r.value, def ? def.decimals : 1) + '</b> ' + esc(r.unit || '') + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + ' ' + (r.org || '')) + '</td><td>' + esc(r.note || '') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无化验记录</td></tr>') +
        '</tbody></table></div></section>'
    }

    if (sub === 'manage') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>录入与指标管理</h2><p>新增类胰蛋白酶/KIT VAF/血象/ALP/骨密度化验、过敏潮红或 TKI 安全随访</p></div></div>' +
        '<div class="grid-3">' +
          '<button type="button" class="action-tile" data-action="add-lab"><strong>＋ 录入化验 / 指标</strong><span>TRYPTASE、KIT_VAF、ANC、PLT、HB、ALP、BMD_T</span></button>' +
          '<button type="button" class="action-tile" data-action="add-anaphylaxis"><strong>＋ 记录过敏潮红与诱因</strong><span>触发诱因、低血压先兆、肾上腺素笔效期与 0–4 级自评</span></button>' +
          '<button type="button" class="action-tile" data-action="add-tki-safety"><strong>＋ 记录 TKI 安全监测</strong><span>阿伐替尼/米哚妥林期血小板、眶周水肿与出血预警</span></button>' +
        '</div>' +
      '</section>'
    }

    return (data().METRIC_GROUPS || []).map(function (g) {
      var defs = metricDefs().filter(function (m) { return m.category === g.key })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>' + esc(g.desc) + '</p></div></div>' +
        '<div class="cards-grid">' + defs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')
  }

  function renderOneChart(prof) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-24']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 310
    var padL = 46, padR = 58, padT = 64, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    function laneColor(kind) {
      if (kind === 'avapritinib' || kind === 'midostaurin') return '#b86b1b'
      if (kind === 'anti_mediator') return '#2d7d6b'
      if (kind === 'epinephrine_rescue') return '#c75c3a'
      return '#4f6b82'
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 2) * 20
        var color = laneColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#eadfd3" stroke-dasharray="2,3"/>'
    }).join('')

    var curvesHtml = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return ''
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = def.chartMode === 'discrete_node' ? 0 : Math.min.apply(null, vals)
      var maxV = def.chartMode === 'discrete_node' ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      var pathEl = ''
      if (def.chartMode !== 'discrete_node' && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = def.chartMode === 'discrete_node' ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(def.shortTitle + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      var endLbl = lastPt ? '<text x="' + (lastPt.x + 8).toFixed(1) + '" y="' + (lastPt.y + 3.5).toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(def.color) + '">' + esc(fmtNum(lastPt.row.value, def.decimals)) + '</text>' : ''
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + endLbl + '</g>'
    }).join('')

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#7d6b5d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (d.chartMode === 'discrete_node' ? ' · 离散不连线' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          var color = laneColor(t.courseKind)
          return '<span><i style="background:' + color + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(d.shortTitle) + (d.chartMode === 'discrete_node' ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = ''
    if (state.pinnedPoint) {
      var pp = state.pinnedPoint
      pinBox = '<div class="pin-box"><strong>已固定点位：' + esc(pp.title) + '</strong> · ' + esc(pp.date) + ' · <b>' + esc(pp.value) + ' ' + esc(pp.unit) + '</b>（' + esc(pp.org || '本人/门诊') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原始报告</button></div>'
    }

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标病情一图秀</h2><p>各指标按全期范围独立归一化（0–100% 相对走势），顶部泳道展示阿伐替尼/抗介质/骨保护方案；过敏潮红自评仅画离散节点不连线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示治疗泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="系统性肥大细胞增多症多指标一图秀">' +
        swimHtml + gridHtml + curvesHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 每条数值线按该指标全期范围独立归一化（0–100%），不代表不同指标数值可比；点击圆点可固定查看来源</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTimeline(prof, sub) {
    if (sub === 'tracks') {
      var gradeRows = labsFor(prof, 'SM_ANAPHYLAXIS_FLUSH', 'all')
      return '<section class="card">' +
        '<div class="card-head"><div><h2>过敏潮红与介质发作随访轨（离散节点）</h2><p>过敏潮红与介质发作分级（0–4 级）为离散状态自评，不在曲线上强行连续插值</p></div></div>' +
        '<ul class="list">' + (gradeRows.map(function (r) {
          return '<li><div><strong>' + esc(r.date) + ' · ' + esc(r.value) + ' 级</strong><small>' + esc(r.note || r.carePhase || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无自评记录</li>') + '</ul>' +
      '</section>'
    }
    return renderOneChart(prof)
  }

  function renderTreatment(prof, sub) {
    var pt = prof.pathology || {}
    var addBtn = '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button>'

    if (sub === 'pathology') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>SM 亚型 / 骨髓病理与 B/C 发现原话</h2><p>仅照录骨髓活检、免疫表型（CD117/CD25/CD2）与病历 B/C 发现原文，工作台绝不推算分型</p></div>' + addBtn + '</div>' +
        '<div class="kv-grid">' +
          '<div><span>WHO / ICC 亚型原话</span><strong>' + esc(pt.documentedSubtypeText || pt.smSubtypeLabel || '待补充') + '</strong></div>' +
          '<div><span>CD117 / 类胰蛋白酶</span><strong>' + esc(pt.ihcCd117TryptaseText || '待补充') + '</strong></div>' +
          '<div><span>CD25 / CD2 异常表型</span><strong>' + esc(pt.ihcCd25Cd2Status || '待补充') + '</strong></div>' +
          '<div><span>KIT D816V 突变与方法</span><strong>' + esc((pt.kitD816vStatus || '—') + (pt.kitAssayMethod ? ' · ' + pt.kitAssayMethod : '')) + '</strong></div>' +
          '<div><span>B 发现原话（负荷指标）</span><strong>' + esc(pt.documentedBFindingsText || '无 / 待补充') + '</strong></div>' +
          '<div><span>C 发现原话（器官损伤）</span><strong>' + esc(pt.documentedCFindingsText || '无 / 待补充') + '</strong></div>' +
        '</div>' +
        '<div class="quote-box"><strong>骨髓组织学原文：</strong>' + esc(pt.histologyText || '暂无骨髓病理原文登记') + '</div>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    if (sub === 'kit_burden') {
      var kits = prof.kitAssessments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>KIT D816V 负荷与血清类胰蛋白酶基线评估</h2><p>仅记录客观血清类胰蛋白酶、ddPCR KIT VAF%、骨髓肥大细胞比例及医生原话，不作疗效自动判定</p></div>' + addBtn + '</div>' +
        '<ul class="list">' + (kits.map(function (kt) {
          return '<li><div><strong>' + esc(kt.assessedOn) + ' · ' + esc(kt.timepointLabel) + ' · 类胰蛋白酶 ' + fmtNum(kt.tryptaseNgMl, 1) + ' ng/mL · KIT VAF ' + fmtNum(kt.kitVafPct, 2) + '%</strong>' +
            '<small>样本：' + esc(kt.sampleSource || '外周血') + (kt.bmMastCellPct != null ? ' · 骨髓浸润 ' + kt.bmMastCellPct + '%' : '') + (kt.spleenLengthCm != null ? ' · 脾长径 ' + kt.spleenLengthCm + ' cm' : '') + ' · ' + esc(kt.clinicalNoteVerbatim || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无分子与负荷评估记录</li>') + '</ul>' +
        '<div class="card-foot-actions">' + addBtn + '</div>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>阿伐替尼 / 米哚妥林 / 抗介质方案与行动计划</h2><p>记录靶向 TKI、抗组胺/色甘酸钠、肾上腺素笔应急备存与骨保护输注，自动同步一图秀治疗泳道</p></div>' + addBtn + '</div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || t.courseKind) + '</span>' +
          '<small>' + esc(t.startDate) + (t.endDate ? ' ～ ' + esc(t.endDate) : ' 至今') + ' · ' + esc(t.regimenText || '') + ' · ' + esc(t.org || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无治疗事件，点击右上角或底部按钮新增</li>') + '</ul>' +
      '<div class="quote-box"><strong>医生行动计划（原话照录）：</strong>' + esc(prof.actionPlan || '尚未录入医生行动计划原文') + '</div>' +
      '<div class="card-foot-actions">' + addBtn + '</div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'mediator_gi_skin') {
      var mls = filterPublicRecords(prof.mediatorLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>皮肤色素性荨麻疹与消化道介质日志</h2><p>记录躯干四肢斑丘疹/Darier 征、瘙痒、腹泻次数、腹痛反酸与当日抗介质用药</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-mediator">＋ 记录皮肤/消化道日志</button></div>' +
        '<ul class="list">' + (mls.map(function (ml) {
          return '<li><div><strong>' + esc(ml.loggedOn) + ' · 腹泻 ' + esc(ml.diarrheaEpisodes != null ? ml.diarrheaEpisodes + ' 次' : '0 次') + (ml.pruritusFlag ? ' · 伴瘙痒' : ' · 无明显瘙痒') + '</strong>' +
            '<small>' + esc(ml.skinLesionNote || '') + ' · 用药：' + esc(ml.mediatorMedText || '未填') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无皮肤与消化道介质日志</li>') + '</ul></section>'
    }

    if (sub === 'bone_density') {
      var bds = filterPublicRecords(prof.boneDensityLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>骨质疏松 / 骨密度 T 值与骨折预防</h2><p>记录 DXA 腰椎与股骨颈 T 值、25-羟维生素 D 及双膦酸盐/钙剂随访</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-bone">＋ 登记骨密度 DXA</button></div>' +
        '<ul class="list">' + (bds.map(function (bd) {
          var cls = Number(bd.minTScore) <= -2.5 ? 'warn' : 'ok'
          return '<li><div><strong>' + esc(bd.scannedOn) + ' · 最低 T 值 ' + fmtNum(bd.minTScore, 1) + ' SD（腰椎 ' + fmtNum(bd.lumbarTScore, 1) + ' / 股骨颈 ' + fmtNum(bd.femoralNeckTScore, 1) + '）</strong> <span class="tag ' + cls + '">维D ' + fmtNum(bd.vitaminDNgMl, 1) + ' ng/mL</span>' +
            '<small>' + esc(bd.boneMedText || '') + ' · ' + esc(bd.fractureHistoryNote || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无骨密度随访记录</li>') + '</ul></section>'
    }

    if (sub === 'avapritinib_safety') {
      var tks = filterPublicRecords(prof.tkiSafetyLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>TKI 血小板 / 出血 / 水肿与认知安全随访</h2><p>阿伐替尼/米哚妥林用药期重点核对 PLT（&lt;50 ×10⁹/L 警戒）、眶周水肿、突发头痛与认知记忆备注</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-tki-safety">＋ 记录 TKI 安全随访</button></div>' +
        '<ul class="list">' + (tks.map(function (ts) {
          var cls = Number(ts.pltVal) < 50 ? 'warn' : (Number(ts.pltVal) < 100 ? 'warn' : 'ok')
          return '<li><div><strong>' + esc(ts.loggedOn) + ' · ' + esc(ts.tkiNameDose || 'TKI 监测') + ' · PLT ' + fmtNum(ts.pltVal, 0) + ' ×10⁹/L</strong> <span class="tag ' + cls + '">' + (ts.bleedingOrHeadache ? '有出血/头痛提示' : '无出血警戒') + '</span>' +
            '<small>水肿：' + (ts.periorbitalEdema ? '有眶周/下肢水肿' : '无') + ' · 认知：' + esc(ts.cognitiveNote || '正常') + ' · 医嘱：' + esc(ts.doseActionNote || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 TKI 安全随访记录</li>') + '</ul></section>'
    }

    var anas = filterPublicRecords(prof.anaphylaxisLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>过敏诱因 / 潮红与肾上腺素笔应急日志</h2><p>记录昆虫叮咬、温度骤变、造影剂/NSAIDs 诱因、潮红/低血压先兆及随身 2 支肾上腺素笔效期</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-anaphylaxis">＋ 记录过敏潮红</button></div>' +
      '<ul class="list">' + (anas.map(function (an) {
        return '<li><div><strong>' + esc(an.loggedOn) + ' · ' + esc(an.triggerCategory || '诱因记录') + ' · 发作 ' + esc(an.episodeLevel != null ? an.episodeLevel + ' 级' : '—') + '</strong> <span class="tag">肾上腺素笔效期 ' + esc(an.epiPenExpiry || '待核对') + '</span>' +
          '<small>潮红：' + (an.flushingFlag ? '是' : '否') + ' · 低血压/晕厥：' + (an.hypotensionSyncope ? '是' : '否') + ' · 用笔：' + (an.epinephrineUsed ? '已使用' : '未用') + ' · ' + esc(an.note || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无过敏潮红记录</li>') + '</ul></section>'
  }

  function renderTrials(prof, sub) {
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var total = state.trialSnapshotTotal || (data().TRIAL_SNAPSHOT_META && data().TRIAL_SNAPSHOT_META.totalCount) || records.length
    var meta = data().TRIAL_SNAPSHOT_META || { snapshotDate: '2026-11-24' }
    var pt = prof.pathology || {}
    var defaultSubtype = (pt.smSubtype === 'asm' || pt.smSubtype === 'sm_ahn' || pt.smSubtype === 'mcl' || prof.id === 'B') ? 'advsm_asm' : 'ism_ssm'
    var prefs = {
      type: state.trialType,
      region: state.trialRegion,
      subtype: state.trialSubtype === 'all' ? defaultSubtype : state.trialSubtype
    }
    var kw = String(state.trialKw || '').trim().toLowerCase()
    var savedSet = new Set(prof.savedTrials || [])

    var list = records.map(function (r) {
      var evalItems = global.MastTrialMatch ? global.MastTrialMatch.items(r, prefs) : []
      var sc = global.MastTrialMatch ? global.MastTrialMatch.score(evalItems) : { pct: null, ok: 0, m: 0, unknown: 1, tier: '需补充信息', reason: '' }
      return { r: r, items: evalItems, sc: sc }
    })

    if (sub === 'saved') {
      list = list.filter(function (x) { return savedSet.has(x.r.nctId) })
    }
    if (kw) {
      list = list.filter(function (x) {
        var hay = (x.r.nctId + ' ' + (x.r.title || '') + ' ' + (x.r.fullTitle || '') + ' ' + (x.r.conditions || []).join(' ')).toLowerCase()
        return hay.indexOf(kw) >= 0
      })
    }

    var toolbar = '<div class="toolbar">' +
      '<input id="trial-kw" type="search" value="' + esc(state.trialKw) + '" placeholder="检索 NCT 号 / 方案 / 药物（如 Avapritinib、Bezuclastinib、ISM、AdvSM）">' +
      '<select id="trial-type" aria-label="研究类型">' +
        '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
        '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
        '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
      '</select>' +
      '<select id="trial-region" aria-label="地区偏好">' +
        '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全球研究中心</option>' +
        '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先中国/港澳台中心</option>' +
      '</select>' +
      '<select id="trial-subtype" aria-label="临床情景">' +
        '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>按档案情景（' + esc(pt.smSubtypeLabel || 'SM') + '）</option>' +
        '<option value="ism_ssm"' + (state.trialSubtype === 'ism_ssm' ? ' selected' : '') + '>非进展型（ISM / SSM）</option>' +
        '<option value="advsm_asm"' + (state.trialSubtype === 'advsm_asm' ? ' selected' : '') + '>进展型 AdvSM（ASM / SM-AHN / MCL）</option>' +
      '</select>' +
    '</div>'

    var cards = list.map(function (entry) {
      var r = entry.r
      var sc = entry.sc
      var isSaved = savedSet.has(r.nctId)
      var scoreCls = sc.pct == null ? 'yellow' : (sc.pct >= 75 ? '' : (sc.pct === 0 ? 'rose' : 'yellow'))
      var pctText = sc.pct == null ? '—' : (sc.pct + '%')
      var stars = sc.pct == null ? '需补充' : (sc.pct >= 75 ? '★★★' : (sc.pct >= 40 ? '★★☆' : '☆☆☆'))
      var evHtml = entry.items.map(function (it) {
        return '<li><span class="ev-st">' + esc(it.state) + '</span><div><strong>' + esc(it.label) + '</strong><small>' + esc(it.got) + '</small></div></li>'
      }).join('')

      return '<article class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(r.nctId) + '</span>' +
            '<span class="tag">' + esc(r.overallStatus || '未知') + ' · 未核实</span>' +
            (r.hasChinaSite ? '<span class="tag ok">含中国中心</span>' : '') +
            '<button type="button" class="btn-mini" data-toggle-trial="' + esc(r.nctId) + '">' + (isSaved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>' +
          '<h3>' + esc(r.title || r.fullTitle) + '</h3>' +
          '<div class="trial-three-elements">' +
            '<div class="trial-elem-col"><h4>① 研究目的</h4><p>' + esc(r.purpose || '需核实官方登记页研究目的') + '</p></div>' +
            '<div class="trial-elem-col"><h4>② 给药方式</h4><p>' + esc(r.route || '见官方登记页给药途径说明') + '</p></div>' +
            '<div class="trial-elem-col"><h4>③ 用药方案与关键入排</h4><p>' + esc(r.regimenAndKeyCriteria || '见下方逐条三态证据链') + '</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
        '</div>' +
        '<div class="tc-score ' + scoreCls + '">' +
          '<small>登记字段符合度</small>' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>' + esc(stars + ' · ' + sc.tier) + '</small>' +
          '<small>' + esc(sc.ok + ' / ' + sc.m + ' 项对得上') + '</small>' +
          '<small>待确认 ' + esc(sc.unknown) + ' 项</small>' +
          '<small>不是入组资格 · 未核实</small>' +
        '</div>' +
      '</article>'
    }).join('') || '<p class="muted">当前筛选条件下暂无匹配记录（快照共 ' + total + ' 条）。</p>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>系统性肥大细胞增多症临床试验快照对账</h2><p>快照 ' + esc(meta.snapshotDate) + ' · 库内共 ' + esc(total) + ' 条（展示代表样本 ' + records.length + ' 条）· 登记状态未核实，不是入组资格，严格排除健康人群/预防性疫苗试验</p></div></div>' +
      toolbar +
      '<div class="trial-list">' + cards + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 文档解析闭环</h2><p>上传骨髓病理、KIT D816V 基因、类胰蛋白酶或 DXA 骨密度 PDF，抽取文本后进入待核对候选队列，人工确认才落库</p></div></div>' +
        '<p class="muted">当前 Token 状态：' + (state.mineruConfigured ? '已配置（' + esc(state.mineruMasked) + '）' : '未配置（可在「全局设置 → MinerU 文档解析」保存）') + '</p>' +
        '<div class="toolbar">' +
          '<input type="file" id="mineru-file" accept=".pdf,.png,.jpg,.jpeg">' +
          '<button type="button" class="btn-primary" data-action="mineru-demo">模拟解析示例报告</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'candidates') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>待核对候选队列（' + state.mineruCandidates.length + ' 条）</h2><p>事实四层分离：未点击「核对采用」前不进入正式化验表</p></div></div>' +
        '<ul class="list">' + (state.mineruCandidates.map(function (c) {
          return '<li><div><strong>' + esc(c.date) + ' · ' + esc(c.metricKey) + ' = ' + esc(c.value) + ' ' + esc(c.unit) + '</strong><small>来源：' + esc(c.source) + ' · ' + esc(c.note) + '</small></div>' +
            '<button type="button" class="btn-primary" data-adopt-cand="' + esc(c.id) + '">核对采用</button></li>'
        }).join('') || '<li class="muted">候选队列已全部核对完毕</li>') + '</ul></section>'
    }
    var reps = filterPublicRecords(prof.reports)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>资料库与报告原文</h2><p>点击可查看全页报告原文（私密报告已隔离）</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-report">＋ 登记报告</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag">' + esc(r.sourceState || r.kind) + '</span>' +
          '<small>' + esc(r.reportedOn || '') + ' · ' + esc(r.keyFinding || '') + '</small></div>' +
          '<button type="button" class="btn-ghost" data-view-report="' + esc(r.id) + '">查看原文</button></li>'
      }).join('') || '<li class="muted">暂无公开报告</li>') + '</ul></section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card priv-card">' +
        '<div class="card-head"><div><h2>私密记录区（三出口严格隔离）</h2><p>此区记录默认 is_private=1，绝不进入看板摘要、复诊导出或 AI 对话草稿</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.notedOn) + ' · ' + esc(f.topic || '私密随笔') + '</strong> <span class="tag priv">仅本机可见</span>' +
            '<p>' + esc(f.body) + '</p></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul></section>'
    }
    if (sub === 'hospitals') {
      var hosps = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院信息</h2><p>记录随访医院、血液科/变态反应科与罕见病专病门诊</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 添加医院</button></div>' +
        '<ul class="list">' + (hosps.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + ' · ' + esc(h.contact || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院登记</li>') + '</ul></section>'
    }
    var preps = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>复诊问题清单与脱敏导出</h2><p>已自动排除全部私密记录（filterPublicRecords）</p></div>' +
      '<div class="toolbar">' +
        '<button type="button" class="btn-primary" data-action="add-prep">＋ 添加问题</button>' +
        '<button type="button" class="btn-ghost" data-action="draft-visit">送到 AI 整理</button>' +
      '</div></div>' +
      '<ul class="list">' + (preps.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无待问问题</li>') + '</ul></section>'
  }

  function renderSettings(prof, sub) {
    if (sub === 'mineru') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MinerU 接口配置</h2><p>Token 仅保存在本机密钥文件（0600），不落数据库、不上传第三方</p></div></div>' +
        '<div class="toolbar">' +
          '<input id="mineru-token-input" type="password" placeholder="粘贴 MinerU API Token">' +
          '<button type="button" class="btn-primary" data-action="save-mineru">保存 Token</button>' +
        '</div>' +
      '</section>'
    }
    if (sub === 'snapshot') {
      var meta = data().TRIAL_SNAPSHOT_META || {}
      return '<section class="card">' +
        '<div class="card-head"><div><h2>临床试验快照状态</h2><p>离线快照来源与条数说明</p></div></div>' +
        '<div class="kv-grid">' +
          '<div><span>快照日期</span><strong>' + esc(meta.snapshotDate || '2026-11-24') + '</strong></div>' +
          '<div><span>去重总条数</span><strong>' + esc(state.trialSnapshotTotal || meta.totalCount || 114) + ' 条</strong></div>' +
          '<div><span>数据源</span><strong>' + esc(meta.source || 'ClinicalTrials.gov API v2') + '</strong></div>' +
          '<div><span>说明</span><strong>登记状态未核实 · 以官方登记页为准</strong></div>' +
        '</div>' +
      '</section>'
    }
    return '<section class="card">' +
      '<div class="card-head"><div><h2>本机安全资料目录</h2><p>严禁选择用户主目录、桌面、下载文件夹或系统临时目录</p></div></div>' +
      '<div class="toolbar">' +
        '<input id="data-root-input" type="text" value="' + esc(state.dataRoot || '') + '" placeholder="/Users/你的名字/Documents/mast-data">' +
        '<button type="button" class="btn-primary" data-action="save-root">保存目录</button>' +
      '</div>' +
    '</section>'
  }

  function render() {
    var prof = curProfile()
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var main = $('#main')
    if (!main || !prof) return
    var sub = curSub(state.page)
    var html = ''
    if (state.page === 'dashboard') html = renderDashboard(prof, sub)
    else if (state.page === 'metrics') html = renderMetrics(prof, sub)
    else if (state.page === 'timeline') html = renderTimeline(prof, sub)
    else if (state.page === 'treatment') html = renderTreatment(prof, sub)
    else if (state.page === 'care') html = renderCare(prof, sub)
    else if (state.page === 'trials') html = renderTrials(prof, sub)
    else if (state.page === 'records') html = renderRecords(prof, sub)
    else if (state.page === 'visits') html = renderVisits(prof, sub)
    else if (state.page === 'settings') html = renderSettings(prof, sub)
    main.innerHTML = html
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog')
    var t = $('#dialog-title')
    var b = $('#dialog-body')
    if (!dlg || !t || !b) return
    t.textContent = title
    b.innerHTML = bodyHtml
    dlg._onSubmit = onSubmit
    if (typeof dlg.showModal === 'function') dlg.showModal()
    else dlg.setAttribute('open', 'open')
  }

  function closeDialog() {
    var dlg = $('#dialog')
    if (!dlg) return
    if (typeof dlg.close === 'function' && dlg.open) dlg.close()
    else dlg.removeAttribute('open')
  }

  function postRecord(kind, payload, isPrivate) {
    var prof = curProfile()
    if (!prof) return Promise.reject(new Error('无当前档案'))
    if (location.protocol === 'file:' || !global.MAST_LIVE_API) {
      return Promise.resolve({ ok: true, localOnly: true })
    }
    return fetch(apiUrl('/api/records'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload, private: Boolean(isPrivate) })
    }).then(function (r) {
      if (!r.ok) return r.json().then(function (e) { throw new Error(e.error || ('HTTP ' + r.status)) })
      return r.json()
    })
  }

  function openAddTreatmentDialog() {
    var today = data().TODAY || '2026-11-24'
    openDialog('记录新治疗事件（系统性肥大细胞增多症专科）', '' +
      '<label class="dialog-field"><span>治疗类型</span><select name="courseKind">' +
        '<option value="avapritinib">阿伐替尼（Avapritinib · KIT D816V 抑制剂）</option>' +
        '<option value="midostaurin">米哚妥林（Midostaurin）</option>' +
        '<option value="anti_mediator">抗介质方案（H1/H2 抗组胺 + 色甘酸钠）</option>' +
        '<option value="epinephrine_rescue">肾上腺素自动注射笔应急/更换</option>' +
        '<option value="bone_therapy">骨保护治疗（双膦酸盐 / 维生素 D）</option>' +
        '<option value="cladribine">克拉屈滨减瘤治疗</option>' +
        '<option value="other">其他专科治疗</option>' +
      '</select></label>' +
      '<label class="dialog-field"><span>治疗名称（简短标签）</span><input name="title" required placeholder="如 阿伐替尼 100mg 维持 / 唑来膦酸年度输注"></label>' +
      '<label class="dialog-field"><span>开始日期</span><input name="startDate" type="date" required value="' + esc(today) + '"></label>' +
      '<label class="dialog-field"><span>结束日期（进行中可留空）</span><input name="endDate" type="date"></label>' +
      '<label class="dialog-field"><span>方案 / 剂量原话</span><input name="regimenText" placeholder="如 Avapritinib 100mg qd 或 西替利嗪+法莫替丁"></label>' +
      '<label class="dialog-field"><span>状态</span><select name="statusText"><option value="进行中">进行中</option><option value="已完成">已完成</option><option value="已调量">已调量</option><option value="备存随身">备存随身</option></select></label>' +
      '<label class="dialog-field"><span>就诊医院 / 科室</span><input name="org" placeholder="如 血液内科 / 变态反应科"></label>' +
      '<label class="dialog-field"><span>备注</span><textarea name="note" rows="2" placeholder="客观记录血小板调量节点、不良反应或医嘱备注"></textarea></label>',
      function (fd) {
        var payload = {
          courseKind: fd.get('courseKind'),
          title: String(fd.get('title') || '').trim(),
          startDate: fd.get('startDate'),
          endDate: fd.get('endDate') || null,
          regimenText: String(fd.get('regimenText') || '').trim(),
          statusText: fd.get('statusText'),
          org: String(fd.get('org') || '').trim(),
          note: String(fd.get('note') || '').trim()
        }
        if (!payload.title || !payload.startDate) { toast('请填写治疗名称与开始日期'); return }
        postRecord('treatment', payload, false).then(function () {
          var prof = curProfile()
          prof.treatments = prof.treatments || []
          prof.treatments.push(Object.assign({ id: 'tr-' + Date.now() }, payload))
          closeDialog()
          render()
          toast('已记录治疗事件并落库本机 SQLite')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      }
    )
  }

  function openNewProfileDialog() {
    openDialog('新建患者档案', '' +
      '<label class="dialog-field"><span>档案名称 / 昵称</span><input name="name" required maxlength="40" placeholder="如 陈同学（个人随访）"></label>' +
      '<label class="dialog-field"><span>年龄（选填）</span><input name="ageYears" type="number" min="1" max="120" placeholder="如 42"></label>' +
      '<label class="dialog-field"><span>亚型或备注标签</span><input name="meta" placeholder="如 ISM 惰性 · 门诊抗介质随访"></label>',
      function (fd) {
        var name = String(fd.get('name') || '').trim()
        var age = fd.get('ageYears') ? Number(fd.get('ageYears')) : null
        var meta = String(fd.get('meta') || '').trim()
        if (!name) { toast('请填写档案名称'); return }
        var doneLocal = function (key) {
          profiles().push({
            id: key, name: name, ageYears: age, tag: meta || '个人随访档案',
            headline: '新建个人随访档案（is_demo=0），可点击「记录化验」与「记录新治疗事件」开始记录。',
            isDemo: false, pathology: {}, kitAssessments: [], treatments: [], labs: [],
            anaphylaxisLogs: [], mediatorLogs: [], boneDensityLogs: [], tkiSafetyLogs: [],
            meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          })
          state.profileId = key
          closeDialog()
          render()
          toast('已创建新档案：' + name)
        }
        if (location.protocol === 'file:' || !global.MAST_LIVE_API) { doneLocal('local-' + Date.now()); return }
        fetch(apiUrl('/api/subjects'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name: name, ageYears: age, meta: meta })
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status)
          return r.json()
        }).then(function (res) {
          doneLocal(res.profileKey || ('local-' + Date.now()))
        }).catch(function (e) { toast('新建失败：' + e.message) })
      }
    )
  }

  function openAddLabDialog() {
    var today = data().TODAY || '2026-11-24'
    var opts = metricDefs().map(function (m) {
      return '<option value="' + esc(m.key) + '">' + esc(m.shortTitle + '（' + m.unit + '）') + '</option>'
    }).join('')
    openDialog('录入化验 / 监测指标', '' +
      '<label class="dialog-field"><span>指标项目</span><select name="metricKey">' + opts + '</select></label>' +
      '<label class="dialog-field"><span>日期</span><input name="date" type="date" required value="' + esc(today) + '"></label>' +
      '<label class="dialog-field"><span>数值</span><input name="value" type="number" step="0.01" required placeholder="输入客观数值"></label>' +
      '<label class="dialog-field"><span>分轨阶段</span><select name="carePhase"><option value="初诊基线">初诊基线</option><option value="抗介质稳定期">抗介质稳定期</option><option value="阿伐替尼启动期">阿伐替尼启动期</option><option value="阿伐替尼维持随访">阿伐替尼维持随访</option><option value="急性发作复查">急性发作复查</option></select></label>' +
      '<label class="dialog-field"><span>检验机构</span><input name="org" value="检验科"></label>' +
      '<label class="dialog-field"><span>备注</span><input name="note" placeholder="可选"></label>',
      function (fd) {
        var mKey = fd.get('metricKey')
        var def = metricByKey(mKey)
        var payload = {
          metricKey: mKey,
          date: fd.get('date'),
          value: Number(fd.get('value')),
          unit: def ? def.unit : '',
          carePhase: fd.get('carePhase'),
          org: String(fd.get('org') || '').trim(),
          note: String(fd.get('note') || '').trim()
        }
        postRecord('lab', payload, false).then(function () {
          var prof = curProfile()
          prof.labs = prof.labs || []
          prof.labs.push(Object.assign({ id: 'lab-' + Date.now() }, payload))
          closeDialog()
          render()
          toast('化验记录已保存')
        }).catch(function (e) { toast('保存失败：' + e.message) })
      }
    )
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-page]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        render()
        return
      }
      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) {
        state.sub[state.page] = subBtn.getAttribute('data-sub')
        render()
        return
      }
      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var fk = flipCard.getAttribute('data-flip')
        state.flipped[fk] = !state.flipped[fk]
        flipCard.classList.toggle('flipped', state.flipped[fk])
        return
      }
      var pinDot = ev.target.closest('[data-pin-metric]')
      if (pinDot) {
        var mk = pinDot.getAttribute('data-pin-metric')
        var idx = Number(pinDot.getAttribute('data-pin-idx'))
        var def = metricByKey(mk)
        var rows = labsFor(curProfile(), mk, state.range)
        var row = rows[idx]
        if (def && row) {
          state.pinnedPoint = { title: def.shortTitle, date: row.date, value: row.value, unit: def.unit, org: row.org }
          render()
        }
        return
      }
      var toggleTrial = ev.target.closest('[data-toggle-trial]')
      if (toggleTrial) {
        var nct = toggleTrial.getAttribute('data-toggle-trial')
        var prof = curProfile()
        prof.savedTrials = prof.savedTrials || []
        var i = prof.savedTrials.indexOf(nct)
        if (i >= 0) prof.savedTrials.splice(i, 1)
        else prof.savedTrials.push(nct)
        render()
        toast(i >= 0 ? '已取消收藏 ' + nct : '已收藏 ' + nct)
        return
      }
      var viewRep = ev.target.closest('[data-view-report]')
      if (viewRep) {
        var rid = viewRep.getAttribute('data-view-report')
        var rep = (curProfile().reports || []).find(function (x) { return x.id === rid })
        if (rep && pv) {
          state._pvReport = rep
          pv.open('report')
        } else if (rep) {
          openDialog(rep.title, '<p>' + esc(rep.fullText || rep.keyFinding) + '</p>', function () { closeDialog() })
        }
        return
      }
      var openRep = ev.target.closest('[data-open="report"], [data-open="pathology"]')
      if (openRep) {
        var firstRep = filterPublicRecords(curProfile().reports)[0]
        if (firstRep && pv) {
          state._pvReport = firstRep
          pv.open('report')
        }
        return
      }
      var openChart = ev.target.closest('[data-open="chart"]')
      if (openChart && pv) {
        pv.open('chart')
        return
      }
      var openLabs = ev.target.closest('[data-open="labs"]')
      if (openLabs && pv) {
        pv.open('labs')
        return
      }
      var adoptBtn = ev.target.closest('[data-adopt-cand]')
      if (adoptBtn) {
        var cid = adoptBtn.getAttribute('data-adopt-cand')
        var ci = state.mineruCandidates.findIndex(function (c) { return c.id === cid })
        if (ci >= 0) {
          var cand = state.mineruCandidates[ci]
          postRecord('lab', { metricKey: cand.metricKey, date: cand.date, value: cand.value, unit: cand.unit, org: cand.source }, false).then(function () {
            curProfile().labs.push({ id: 'lab-' + Date.now(), metricKey: cand.metricKey, date: cand.date, value: cand.value, unit: cand.unit, org: cand.source })
            state.mineruCandidates.splice(ci, 1)
            render()
            toast('已核对并写入正式化验记录')
          }).catch(function (e) { toast('采用失败：' + e.message) })
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (!actBtn) return
      var act = actBtn.getAttribute('data-action')
      if (act === 'go-page') {
        state.page = actBtn.getAttribute('data-to') || 'dashboard'
        render()
      } else if (act === 'add-treatment') {
        openAddTreatmentDialog()
      } else if (act === 'create-subject') {
        openNewProfileDialog()
      } else if (act === 'add-lab') {
        openAddLabDialog()
      } else if (act === 'add-anaphylaxis') {
        var today = data().TODAY || '2026-11-24'
        openDialog('记录过敏潮红与肾上腺素笔应急', '<label class="dialog-field"><span>日期</span><input name="loggedOn" type="date" required value="' + esc(today) + '"></label><label class="dialog-field"><span>触发诱因</span><input name="triggerCategory" placeholder="如 温度骤变 / 昆虫叮咬 / NSAIDs"></label><label class="dialog-field"><span>发作自评（0–4 离散节点）</span><input name="episodeLevel" type="number" min="0" max="4" value="1"></label><label class="dialog-field"><span>肾上腺素笔效期</span><input name="epiPenExpiry" type="date" value="2027-08-31"></label><label class="dialog-field"><span>备注</span><input name="note" placeholder="有无潮红、低血压先兆或应急处理"></label>', function (fd) {
          var p = { loggedOn: fd.get('loggedOn'), triggerCategory: fd.get('triggerCategory'), episodeLevel: Number(fd.get('episodeLevel')), epiPenExpiry: fd.get('epiPenExpiry'), flushingFlag: 1, note: fd.get('note') }
          postRecord('anaphylaxis', p, false).then(function () { curProfile().anaphylaxisLogs.push(p); closeDialog(); render(); toast('已记录过敏潮红日志') })
        })
      } else if (act === 'add-mediator') {
        var todayM = data().TODAY || '2026-11-24'
        openDialog('记录皮肤色素性荨麻疹与消化道日志', '<label class="dialog-field"><span>日期</span><input name="loggedOn" type="date" required value="' + esc(todayM) + '"></label><label class="dialog-field"><span>皮肤皮疹与瘙痒描述</span><input name="skinLesionNote" placeholder="如 躯干斑丘疹较前淡化"></label><label class="dialog-field"><span>当日腹泻次数</span><input name="diarrheaEpisodes" type="number" min="0" value="0"></label><label class="dialog-field"><span>当日抗介质用药</span><input name="mediatorMedText" placeholder="如 西替利嗪 + 法莫替丁"></label>', function (fd) {
          var p = { loggedOn: fd.get('loggedOn'), skinLesionNote: fd.get('skinLesionNote'), diarrheaEpisodes: Number(fd.get('diarrheaEpisodes')), mediatorMedText: fd.get('mediatorMedText') }
          postRecord('mediator', p, false).then(function () { curProfile().mediatorLogs.push(p); closeDialog(); render(); toast('已记录介质日志') })
        })
      } else if (act === 'add-bone') {
        var todayB = data().TODAY || '2026-11-24'
        openDialog('登记 DXA 骨密度 T 值', '<label class="dialog-field"><span>检查日期</span><input name="scannedOn" type="date" required value="' + esc(todayB) + '"></label><label class="dialog-field"><span>最低部位 T 值（SD）</span><input name="minTScore" type="number" step="0.1" required placeholder="如 -1.8"></label><label class="dialog-field"><span>25-羟维生素 D（ng/mL）</span><input name="vitaminDNgMl" type="number" step="0.1" value="30.0"></label><label class="dialog-field"><span>骨保护用药</span><input name="boneMedText" placeholder="如 碳酸钙D3 / 唑来膦酸"></label>', function (fd) {
          var t = Number(fd.get('minTScore'))
          var p = { scannedOn: fd.get('scannedOn'), lumbarTScore: t, femoralNeckTScore: t, minTScore: t, vitaminDNgMl: Number(fd.get('vitaminDNgMl')), boneMedText: fd.get('boneMedText') }
          postRecord('bone_density', p, false).then(function () { curProfile().boneDensityLogs.push(p); closeDialog(); render(); toast('已登记骨密度随访') })
        })
      } else if (act === 'add-tki-safety') {
        var todayT = data().TODAY || '2026-11-24'
        openDialog('记录 TKI 安全监测（血小板/水肿/认知）', '<label class="dialog-field"><span>日期</span><input name="loggedOn" type="date" required value="' + esc(todayT) + '"></label><label class="dialog-field"><span>靶向药与剂量</span><input name="tkiNameDose" value="阿伐替尼 100mg qd"></label><label class="dialog-field"><span>同期血小板 PLT（×10⁹/L）</span><input name="pltVal" type="number" step="1" required></label><label class="dialog-field"><span>医生调量或安全备注</span><input name="doseActionNote" placeholder="如 血小板 ≥50 继续维持"></label>', function (fd) {
          var p = { loggedOn: fd.get('loggedOn'), tkiNameDose: fd.get('tkiNameDose'), pltVal: Number(fd.get('pltVal')), doseActionNote: fd.get('doseActionNote') }
          postRecord('tki_safety', p, false).then(function () { curProfile().tkiSafetyLogs.push(p); closeDialog(); render(); toast('已记录 TKI 安全随访') })
        })
      } else if (act === 'add-prep') {
        openDialog('添加复诊待问问题', '<label class="dialog-field"><span>问题内容</span><textarea name="content" rows="3" required></textarea></label><label class="dialog-field"><span>来源备注</span><input name="sourceRef" placeholder="如 类胰蛋白酶与骨密度复查"></label>', function (fd) {
          var p = { content: fd.get('content'), sourceRef: fd.get('sourceRef'), addedOn: data().TODAY }
          postRecord('visit_prep', p, false).then(function () { curProfile().visitPrep.push(p); closeDialog(); render(); toast('已添加复诊问题') })
        })
      } else if (act === 'add-feeling') {
        openDialog('写私密感受记录（is_private=1）', '<label class="dialog-field"><span>主题</span><input name="topic" placeholder="如 过敏焦虑 / 复诊心情"></label><label class="dialog-field"><span>内容（绝不进入摘要/导出/AI）</span><textarea name="body" rows="3" required></textarea></label>', function (fd) {
          var p = { notedOn: data().TODAY, topic: fd.get('topic'), body: fd.get('body'), private: true }
          postRecord('feelings', p, true).then(function () { curProfile().feelings.push(p); closeDialog(); render(); toast('已保存私密记录') })
        })
      } else if (act === 'add-hospital') {
        openDialog('添加就诊医院', '<label class="dialog-field"><span>医院名称</span><input name="name" required></label><label class="dialog-field"><span>科室</span><input name="dept"></label><label class="dialog-field"><span>地址 / 备注</span><input name="contact"></label>', function (fd) {
          var body = { profileKey: curProfile().id, name: fd.get('name'), dept: fd.get('dept'), contact: fd.get('contact') }
          if (location.protocol !== 'file:' && global.MAST_LIVE_API) {
            fetch(apiUrl('/api/hospitals'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
          }
          curProfile().hospitals.push(body); closeDialog(); render(); toast('已添加医院')
        })
      } else if (act === 'add-report') {
        openDialog('登记医疗报告', '<label class="dialog-field"><span>报告标题</span><input name="title" required></label><label class="dialog-field"><span>摘要原文</span><textarea name="keyFinding" rows="3"></textarea></label>', function (fd) {
          var p = { title: fd.get('title'), keyFinding: fd.get('keyFinding'), reportedOn: data().TODAY, sourceState: '原件已登记' }
          postRecord('report', p, false).then(function () { curProfile().reports.push(Object.assign({ id: 'rep-' + Date.now() }, p)); closeDialog(); render(); toast('已登记报告') })
        })
      } else if (act === 'draft-visit') {
        var prof = curProfile()
        var pubPreps = filterPublicRecords(prof.visitPrep).map(function (v) { return '- ' + v.content }).join('\n')
        sendDraftToAgent('请帮我把以下客观复诊问题与指标整理成给主诊医生的简明提纲（仅供本人就诊准备，不做诊断）：\n' + (pubPreps || '暂无待问条目'))
      } else if (act === 'save-root') {
        var dir = ($('#data-root-input') && $('#data-root-input').value || '').trim()
        if (isForbiddenDir(dir)) { toast('目录不合法：禁止用户主目录、桌面、下载或系统临时目录'); return }
        state.dataRoot = dir
        if (location.protocol !== 'file:' && global.MAST_LIVE_API) {
          fetch(apiUrl('/api/root'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dir: dir }) })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); toast('安全资料目录已保存') })
            .catch(function (e) { toast('保存失败：' + e.message) })
        } else toast('安全资料目录已记录（演示态）')
      } else if (act === 'save-mineru') {
        var tok = ($('#mineru-token-input') && $('#mineru-token-input').value || '').trim()
        if (!tok) { toast('请输入 Token'); return }
        if (location.protocol !== 'file:' && global.MAST_LIVE_API) {
          fetch(apiUrl('/api/mineru/token'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: tok }) })
            .then(function (r) { return r.json() })
            .then(function (d) { state.mineruConfigured = true; state.mineruMasked = d.masked || '***'; render(); toast('MinerU Token 已保存') })
        } else { state.mineruConfigured = true; state.mineruMasked = 'demo***'; render(); toast('演示态已记录') }
      } else if (act === 'mineru-demo') {
        state.mineruCandidates.push({ id: 'cand-' + Date.now(), target: 'lab', metricKey: 'ALP', date: data().TODAY, value: 96, unit: 'U/L', source: '肝功生化示例.pdf', note: '待人工核对' })
        state.page = 'records'; state.sub.records = 'candidates'; render(); toast('已抽取 1 条候选记录，请人工核对')
      }
    })

    document.addEventListener('change', function (ev) {
      if (ev.target.id === 'profile-select') {
        state.profileId = ev.target.value
        state.pinnedPoint = null
        render()
      } else if (ev.target.id === 'chart-range') {
        state.range = ev.target.value
        render()
      } else if (ev.target.id === 'toggle-episodes') {
        state.showEpisodes = ev.target.checked
        render()
      } else if (ev.target.hasAttribute('data-pick-metric')) {
        var k = ev.target.getAttribute('data-pick-metric')
        if (ev.target.checked) {
          if (state.sel.length >= 4) {
            ev.target.checked = false
            toast('一图秀最多同屏对比 4 项指标')
            return
          }
          if (state.sel.indexOf(k) < 0) state.sel.push(k)
        } else {
          state.sel = state.sel.filter(function (x) { return x !== k })
        }
        render()
      } else if (ev.target.id === 'trial-type') {
        state.trialType = ev.target.value
        render()
      } else if (ev.target.id === 'trial-region') {
        state.trialRegion = ev.target.value
        render()
      } else if (ev.target.id === 'trial-subtype') {
        state.trialSubtype = ev.target.value
        render()
      }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') {
        state.trialKw = ev.target.value
        render()
      }
    })

    var dlgForm = $('#dialog-form')
    if (dlgForm) {
      dlgForm.addEventListener('submit', function (ev) {
        ev.preventDefault()
        var dlg = $('#dialog')
        if (dlg && typeof dlg._onSubmit === 'function') dlg._onSubmit(new FormData(dlgForm))
      })
    }
    var dlgClose = $('#dialog-close')
    var dlgCancel = $('#dialog-cancel')
    if (dlgClose) dlgClose.addEventListener('click', closeDialog)
    if (dlgCancel) dlgCancel.addEventListener('click', closeDialog)

    var btnTheme = $('#btn-theme')
    if (btnTheme) btnTheme.addEventListener('click', function () {
      state.theme = state.theme === 'healing-paper' ? 'clinical-sage' : 'healing-paper'
      document.documentElement.setAttribute('data-theme', state.theme)
    })
    var btnFont = $('#btn-font')
    if (btnFont) btnFont.addEventListener('click', function () {
      state.largeFont = !state.largeFont
      document.documentElement.style.setProperty('--font', state.largeFont ? '17px' : '15px')
    })
    var btnMenu = $('#btn-menu')
    if (btnMenu) btnMenu.addEventListener('click', function () {
      var sb = $('#sidebar')
      if (sb) sb.classList.toggle('open')
    })
    var btnPrimer = $('#btn-primer')
    if (btnPrimer) btnPrimer.addEventListener('click', function () {
      if (global.DiseasePrimer && typeof global.DiseasePrimer.open === 'function') global.DiseasePrimer.open()
    })
    var agToggle = $('#agent-toggle')
    var agClose = $('#btn-agent-close')
    if (agToggle) agToggle.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.toggle('collapsed')
    })
    if (agClose) agClose.addEventListener('click', function () {
      var p = $('#agent-pane')
      if (p) p.classList.add('collapsed')
    })
  }

  var pv = null
  function initPageView() {
    if (typeof global.createPageView !== 'function') return
    pv = global.createPageView({ crumbRoot: '看板' })
    pv.define({
      key: 'report',
      title: '病理报告',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || '骨髓病理与免疫表型报告') + '</h2>' +
          '<p class="muted">报告日期：' + esc(rep.reportedOn || '—') + ' · 来源状态：' + esc(rep.sourceState || '原件已登记') + '</p>' +
          '<div class="quote-box"><strong>关键摘录：</strong>' + esc(rep.keyFinding || '暂无摘录') + '</div>' +
          '<p style="margin-top:12px"><button type="button" class="pv-btn" data-pv-raw="1">查看报告原文 →</button></p></div>'
        var rawBtn = el.querySelector('[data-pv-raw]')
        if (rawBtn) rawBtn.addEventListener('click', function () { pv.open('report_raw') })
      }
    })
    pv.define({
      key: 'report_raw',
      title: '报告原文',
      render: function (el) {
        var rep = state._pvReport || filterPublicRecords(curProfile().reports)[0] || {}
        el.innerHTML = '<div class="card"><h2>' + esc(rep.title || '报告原文') + '</h2>' +
          '<pre style="white-space:pre-wrap;line-height:1.7">' + esc(rep.fullText || rep.keyFinding || '暂无原文') + '</pre></div>'
      }
    })
    pv.define({
      key: 'chart',
      title: '多指标病情一图秀',
      render: function (el) {
        el.innerHTML = renderOneChart(curProfile())
      }
    })
    pv.define({
      key: 'labs',
      title: '化验记录',
      render: function (el) {
        el.innerHTML = renderMetrics(curProfile(), 'table')
      }
    })
    pv.openFromHash()
  }

  function boot() {
    var list = profiles()
    if (list.length) state.profileId = list[0].id
    initPageView()
    bindEvents()
    render()
  }

  global.MAST_APP = {
    APP_INFO: APP_INFO,
    PAGES: PAGES,
    ROUTES: ROUTES,
    state: state,
    render: render,
    filterPublicRecords: filterPublicRecords,
    countPrivateRecords: countPrivateRecords
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.MAST_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.MAST_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.MAST_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[mastpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.MAST_APP) {
      window.MAST_APP.state.trialRecords = t.records
      if (t.total) window.MAST_APP.state.trialSnapshotTotal = t.total
      if (window.MAST_APP.state.page === 'trials') window.MAST_APP.render()
    }
  }).catch(function () {})
})()
