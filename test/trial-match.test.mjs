import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

function loadMatcher() {
  const code = readFileSync(new URL('../prototypes/v0.1/trial-match.js', import.meta.url), 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox)
  return sandbox.window.MastTrialMatch
}

test('35 号临床试验粗筛：系统性肥大细胞增多症治疗试验正常计算符合度与三态证据链', () => {
  const tm = loadMatcher()
  const trial = {
    nctId: 'NCT04996875',
    title: 'Bezuclastinib (CGT9486) in Patients With Advanced Systemic Mastocytosis (APEX)',
    conditions: ['Advanced Systemic Mastocytosis', 'Aggressive Systemic Mastocytosis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    isMastSpecific: true,
  }
  const items = tm.items(trial, { type: 'interventional', region: 'china', subtype: 'advsm_asm' })
  const sc = tm.score(items)
  assert.equal(sc.pct, 100)
  assert.equal(sc.tier, '字段都对得上')
  assert.ok(items.some((i) => i.state === '?' && /未核实/.test(i.got)))
})

test('35 号临床试验硬红线：健康人群 / 预防性疫苗试验一律判硬性条件不满足 (pct: 0)', () => {
  const tm = loadMatcher()
  const healthyTrial = {
    nctId: 'NCT06210099',
    title: 'A Phase 1 Study to Evaluate Pharmacokinetics and Food Effect of Oral KIT Inhibitor in Healthy Adult Volunteers',
    conditions: ['Healthy Volunteers'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: false,
    isMastSpecific: false,
  }
  const items = tm.items(healthyTrial, { type: 'interventional', region: 'all', subtype: 'ism_ssm' })
  const sc = tm.score(items)
  assert.equal(sc.pct, 0)
  assert.equal(sc.tier, '硬性条件不满足')
  assert.ok(items.some((i) => i.hard && i.state === '✕' && /健康人群|预防性疫苗/.test(i.got)))
})

test('可对照项不足 2 条时不强行出百分数 (pct: null)', () => {
  const tm = loadMatcher()
  const minimalTrial = {
    nctId: 'NCT00000002',
    title: 'Systemic Mastocytosis Follow-up Registry',
    conditions: ['Systemic Mastocytosis'],
    rawStudyType: '',
    overallStatus: 'UNKNOWN',
    hasChinaSite: false,
    isMastSpecific: true,
  }
  const items = tm.items(minimalTrial, { type: 'all', region: 'all', subtype: 'all' })
  const sc = tm.score(items)
  assert.equal(sc.pct, null)
  assert.equal(sc.tier, '需补充信息')
})
