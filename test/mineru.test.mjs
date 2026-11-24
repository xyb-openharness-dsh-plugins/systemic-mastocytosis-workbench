import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { resolveMineruToken, saveMineruToken, importFiles, enqueue, parseJob, extractObservationCandidates } from '../dsh/mineru.js'
import { Workbench } from '../dsh/workbench.js'

test('MinerU Token 严格遵守「密钥文件先于环境变量」优先级', () => {
  const r = resolveMineruToken({
    readFileFn: () => 'file-secret-token-1234',
    env: { MINERU_TOKEN: 'env-fallback-token-5678' },
  })
  assert.equal(r.source, 'file')
  assert.equal(r.token, 'file-secret-token-1234')

  const r2 = resolveMineruToken({
    readFileFn: () => null,
    env: { MINERU_TOKEN: 'env-fallback-token-5678' },
  })
  assert.equal(r2.source, 'env')
  assert.equal(r2.token, 'env-fallback-token-5678')
})

test('MinerU 本机文本抽取与核对入库闭环（含重复冲突分流）', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mast-mineru-'))
  const tokenFile = join(dir, 'mineru-token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    assert.equal(saveMineruToken('tok-abc-9999', { tokenFile }).saved, true)
    assert.equal(wb.mineruStatus().masked, '****9999')

    const batch = importFiles([{ name: 'report.txt', size: 100 }, { name: 'bad.exe', size: 10 }])
    assert.equal(batch.accepted.length, 1)
    assert.equal(batch.rejected.length, 1)
    const q = enqueue(batch)
    assert.equal(parseJob(q.jobs[0]).status, 'parsing')

    const sampleText = '2026-11-23\n血清类胰蛋白酶: 36.4 ng/mL\n血小板: 138 ×10^9/L\n碱性磷酸酶: 92 U/L\n骨密度T值: -1.5 SD'
    const cands = extractObservationCandidates(sampleText)
    assert.equal(cands.length, 4)

    const imp = wb.mineruImport({ profileKey: 'A', files: [{ name: 'report.txt', size: 100 }] })
    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'report.txt', text: sampleText })
    assert.equal(ext.candidates.length, 4)

    const ids = ext.candidates.map((c) => c.candidateId)
    const v1 = wb.mineruVerify({ profileKey: 'A', acceptIds: ids })
    assert.equal(v1.accepted.length, 4)
    assert.equal(v1.conflicts.length, 0)

    const imp2 = wb.mineruImport({ profileKey: 'A', files: [{ name: 'report2.txt', size: 100 }] })
    const ext2 = wb.mineruExtractLocal({ batchRowId: imp2.batchRowId, name: 'report2.txt', text: sampleText })
    const v2 = wb.mineruVerify({ profileKey: 'A', acceptIds: ext2.candidates.map((c) => c.candidateId) })
    assert.equal(v2.conflicts.length, 4)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
