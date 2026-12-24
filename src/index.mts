#!/usr/bin/env node

import * as p from '@clack/prompts'
import { join } from 'node:path'
import { backend, createProject, frontend, validateName, type Project } from './project.mjs'

function answer(value: string | symbol) {
  if (typeof value === 'symbol') {
    p.cancel('已取消创建')
    process.exit(0)
  }
  return value
}

async function main() {
  p.intro('Rengar Admin')
  const mode = answer(await p.select({
    message: '请选择项目类型',
    options: [
      { label: '前端 + 后端', value: 'both' },
      { label: '仅前端', value: 'frontend' },
      { label: '仅后端', value: 'backend' },
    ],
  }))

  const projects: Project[] = []
  let root = ''
  if (mode === 'both') {
    root = answer(await p.text({
      message: '项目根目录',
      initialValue: 'rengar-admin',
      validate: value => validateName(value),
    }))
  }

  for (const [key, label, options] of [
    ['frontend', '前端', frontend],
    ['backend', '后端', backend],
  ] as const) {
    if (mode !== 'both' && mode !== key) continue
    const repo = answer(await p.select({ message: '请选择' + label + '模板', options }))
    const name = answer(await p.text({
      message: label + '项目名称',
      initialValue: repo,
      validate(value) {
        if (projects.some(item => item.dir.toLowerCase() === value?.toLowerCase()))
          return '前后端目录不能重名'
        return validateName(value, mode !== 'both')
      },
    }))
    if (mode !== 'both') root = name
    projects.push({ repo, dir: mode === 'both' ? name : '' })
  }

  const spinner = p.spinner()
  spinner.start('正在下载 ' + projects.map(item => item.repo).join('、'))
  try {
    await createProject(root, projects)
    spinner.stop('模板下载完成')
  } catch (error) {
    spinner.stop('创建失败')
    throw error
  }

  for (const { repo, dir } of projects) {
    const isBackend = backend.some(item => item.value === repo)
    const commands = ['cd ' + join(root, dir)]
    if (isBackend) commands.push('# 首次启动请先按 README.md 配置数据库、Redis 并完成初始化')
    if (repo === 'rengar-admin-python') commands.push('uv sync --locked', 'uv run dev')
    else if (repo === 'rengar-admin-springboot') commands.push('./mvnw spring-boot:run')
    else commands.push('pnpm install', 'pnpm dev')
    p.note(commands.join('\n'), isBackend ? '启动后端' : '启动前端')
  }
  p.outro('项目创建成功')
}

main().catch(error => {
  p.log.error(error.message)
  process.exitCode = 1
})
