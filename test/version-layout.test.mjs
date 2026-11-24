import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'
import { version, displayVersion } from '../lib/version.js'
import { PLUGIN_ID, API_PREFIX, HOME_DIR, DB_FILE } from '../lib/identity.js'

test('面板布局参数互补为 1 且身份常量同源', () => {
  assert.equal(assertPanelConfig(PANEL), true)
  assert.equal(PANEL.businessWidth, 0.65)
  assert.equal(AGENT_PANE.default, 0.35)
  assert.equal(PLUGIN_ID, 'mast-main')
  assert.equal(API_PREFIX, 'mast')
  assert.equal(HOME_DIR, 'mast')
  assert.equal(DB_FILE, 'mast_workbench.sqlite')
  assert.ok(version.startsWith('0.1.'))
  assert.ok(displayVersion.startsWith('v0.1.'))
})
