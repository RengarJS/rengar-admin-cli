import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createProject, validateName, frontend, backend } from '../dist/project.mjs'

test('项目目录、模板来源和失败清理', async t => {
  const cwd = process.cwd()
  const tmp = mkdtempSync(join(tmpdir(), 'rengar-test-'))
  process.chdir(tmp)
  t.after(() => {
    process.chdir(cwd)
    rmSync(tmp, { recursive: true })
  })
  for (const name of ['', '.', '..', '../x', '/x', 'a\\b', 'a/b'])
    assert.ok(validateName(name))

  async function download(source, { dir }) {
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'source'), source)
  }
  for (const { value: repo } of [...frontend, ...backend]) {
    await createProject(repo, [{ repo, dir: '' }], download)
    assert.equal(readFileSync(join(repo, 'source'), 'utf8'), 'github:RengarJS/' + repo)
  }
  const pair = [{ repo: frontend[0].value, dir: 'web' }, { repo: backend[1].value, dir: 'api' }]
  const before = readdirSync('.')
  await assert.rejects(createProject('demo', pair, async (source, options) => {
    if (source.endsWith('-python')) throw new Error('offline')
    await download(source, options)
  }), /offline/)
  assert.deepEqual(readdirSync('.'), before)
  await createProject('demo', pair, download)
  await assert.rejects(createProject('demo', pair, download), /已存在/)
  assert.equal(readFileSync('demo/api/source', 'utf8'), 'github:RengarJS/rengar-admin-python')
  assert.equal(readFileSync('demo/web/source', 'utf8'), 'github:RengarJS/rengar-admin')
})
