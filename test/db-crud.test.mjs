import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  openStore, closeStore, tableNames, seedDemoData,
  readBootstrap, createSubject, deleteSubject, addRecord, saveHospital,
} from '../lib/db.mjs'

test('openStore 建全 25 张系统性肥大细胞增多症业务表且含 A/B 演示档案', () => {
  const db = openStore(':memory:')
  const tables = tableNames(db)
  assert.equal(tables.length, 25)
  assert.ok(tables.includes('sm_pathology'))
  assert.ok(tables.includes('kit_tryptase_assessments'))
  assert.ok(tables.includes('anaphylaxis_trigger_logs'))
  assert.ok(tables.includes('mediator_gi_skin_logs'))
  assert.ok(tables.includes('bone_density_logs'))
  assert.ok(tables.includes('tki_safety_logs'))

  const seeded = seedDemoData(db)
  assert.equal(seeded.skipped, false)
  assert.equal(seeded.profiles, 2)

  const b = readBootstrap(db)
  assert.equal(b.profiles.length, 2)
  assert.equal(b.METRIC_DEFS.length, 8)
  assert.equal(b.profiles[0].id, 'A')
  assert.equal(b.profiles[1].id, 'B')
  closeStore(db)
})

test('createSubject 写入 is_demo=0 真实档案且支持删除（演示档案不可删）', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mast-db-'))
  try {
    const db = openStore(join(dir, 'test.sqlite'))
    seedDemoData(db)
    const created = createSubject(db, { name: '测试患者甲', ageYears: 41, meta: 'ISM 惰性随访' })
    assert.equal(created.isDemo, false)
    assert.equal(created.records.length, 3)

    const cantDel = deleteSubject(db, 'A')
    assert.equal(cantDel.deleted, null)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.deleted, created.profileKey)
    assert.equal(del.records.length, 2)
    closeStore(db)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('addRecord 支持化验、治疗事件、分子负荷、过敏潮红、介质日志、骨密度、TKI 安全与私密感受落库 SQLite', () => {
  const db = openStore(':memory:')
  seedDemoData(db)
  const created = createSubject(db, { name: '陈同学', meta: '随访' })
  const k = created.profileKey

  assert.equal(addRecord(db, { kind: 'lab', profileKey: k, payload: { metricKey: 'TRYPTASE', date: '2026-11-20', value: 38.5, unit: 'ng/mL' } }).ok, true)
  assert.equal(addRecord(db, { kind: 'treatment', profileKey: k, payload: { startDate: '2026-11-21', courseKind: 'avapritinib', title: '阿伐替尼 100mg', regimenText: 'qd 空腹' } }).ok, true)
  assert.equal(addRecord(db, { kind: 'kit_tryptase', profileKey: k, payload: { assessedOn: '2026-11-21', timepointLabel: 'on_tki_6m', tryptaseNgMl: 34.2, kitVafPct: 1.5 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'anaphylaxis', profileKey: k, payload: { loggedOn: '2026-11-21', triggerCategory: '温度骤变', episodeLevel: 1 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'mediator', profileKey: k, payload: { loggedOn: '2026-11-21', skinLesionNote: '皮疹淡化', diarrheaEpisodes: 0 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'bone_density', profileKey: k, payload: { scannedOn: '2026-11-21', minTScore: -1.8, vitaminDNgMl: 32.0 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'tki_safety', profileKey: k, payload: { loggedOn: '2026-11-21', tkiNameDose: '阿伐替尼 100mg qd', pltVal: 135 } }).ok, true)
  assert.equal(addRecord(db, { kind: 'feelings', profileKey: k, payload: { body: '担心外出过敏' }, private: true }).ok, true)
  assert.equal(saveHospital(db, { profileKey: k, name: '协和医院', dept: '血液内科' }).ok, true)

  const b = readBootstrap(db)
  const p = b.profiles.find((x) => x.id === k)
  assert.equal(p.labs.length, 1)
  assert.equal(p.treatments.length, 1)
  assert.equal(p.kitAssessments.length, 1)
  assert.equal(p.anaphylaxisLogs.length, 1)
  assert.equal(p.mediatorLogs.length, 1)
  assert.equal(p.boneDensityLogs.length, 1)
  assert.equal(p.tkiSafetyLogs.length, 1)
  assert.equal(p.feelings.length, 1)
  assert.equal(p.feelings[0].private, true)
  assert.equal(p.hospitals.length, 1)
  closeStore(db)
})
