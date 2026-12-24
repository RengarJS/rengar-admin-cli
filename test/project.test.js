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

  mkdirSync('.git')
  writeFileSync('.git/HEAD', 'existing')
  async function download(source, { dir }) {
    mkdirSync(dir, { recursive: true })
    mkdirSync(join(dir, '.git'))
    writeFileSync(join(dir, '.gitignore'), 'dist/')
    writeFileSync(join(dir, 'source'), source)
  }
  for (const { value: repo } of [...frontend, ...backend]) {
    await createProject('.', [{ repo, dir: repo }], download)
    assert.equal(readFileSync(join(repo, 'source'), 'utf8'), 'github:RengarJS/' + repo)
  }
  const pair = [{ repo: frontend[0].value, dir: 'web' }, { repo: backend[1].value, dir: 'api' }]
  const all = [...frontend, ...backend].map(({ value }) => ({ repo: value, dir: 'new-' + value }))
  await createProject('.', all, download)
  assert.equal(readFileSync('.git/HEAD', 'utf8'), 'existing')
  for (const { repo, dir } of all) {
    assert.deepEqual(readdirSync(dir).sort(), ['.gitignore', 'source'])
    assert.equal(readFileSync(join(dir, 'source'), 'utf8'), 'github:RengarJS/' + repo)
  }
  await assert.rejects(createProject('.', [pair[0], all[0]], download), /已存在/)
  await assert.rejects(createProject('.', [pair[0], pair[0]], download), /重名/)
  await assert.rejects(createProject('.', [{ repo: 'test', dir: '../x' }], download), /有效目录名/)
  assert.ok(!readdirSync('.').includes('web'))
  const before = readdirSync('.')
  await assert.rejects(createProject('demo', pair, async (source, options) => {
    if (source.endsWith('-fastapi')) throw new Error('offline')
    await download(source, options)
  }), /offline/)
  assert.deepEqual(readdirSync('.'), before)
  await createProject('demo', pair, download)
  await assert.rejects(createProject('demo', pair, download), /已存在/)
  assert.ok(!readdirSync('demo/api').includes('.git'))
  assert.equal(readFileSync('demo/api/source', 'utf8'), 'github:RengarJS/rengar-admin-fastapi')
  assert.equal(readFileSync('demo/web/source', 'utf8'), 'github:RengarJS/rengar-admin-naive')
})
