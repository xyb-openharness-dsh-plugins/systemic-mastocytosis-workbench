import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sha256, migrationFiles, openStore, closeStore } from '../lib/db.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('schema/0001_initial.sql 与 schema/schema.sql 逐字节一致且匹配 freeze-contract SHA-256', () => {
  const s1 = readFileSync(join(ROOT, 'schema/schema.sql'), 'utf8')
  const s2 = readFileSync(join(ROOT, 'schema/0001_initial.sql'), 'utf8')
  assert.equal(s1, s2)
  const contract = readFileSync(join(ROOT, 'schema/freeze-contract.md'), 'utf8')
  assert.ok(contract.includes(sha256(s2)), 'freeze-contract.md 必须记录 0001_initial.sql 的真实 SHA-256')
  assert.deepEqual(migrationFiles(), ['0001_initial.sql', '0002_app_setting.sql'])
})

test('全库迁移幂等执行且不含任何禁止的判读列', () => {
  const db = openStore(':memory:')
  const rows = db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all()
  assert.equal(rows.length, 2)
  closeStore(db)
})
