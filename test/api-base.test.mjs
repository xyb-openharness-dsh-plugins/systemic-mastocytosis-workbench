import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 规范化与双形态识别（standalone / hosted）', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('/api/mast/'), '/api/mast')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/mast'), 'hosted')
})

test('validateApiBase 拒绝完整 URL、尾部 /api 与空白', () => {
  assert.equal(validateApiBase('http://127.0.0.1:7828').ok, false)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('/mast/api').ok, false)
  assert.equal(validateApiBase('/api/mast').ok, true)
  assert.equal(buildApiUrl('/api/mast', '/api/bootstrap'), '/api/mast/api/bootstrap')
  assert.equal(guardStartupApiBase('/api').ok, false)
  assert.equal(guardStartupApiBase('/api/mast').ok, true)
})
