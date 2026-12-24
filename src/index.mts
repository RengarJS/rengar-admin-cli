#!/usr/bin/env node

import * as p from '@clack/prompts'
import { join } from 'node:path'
import { backend, createProject, frontend, validateName, type Project } from './project.mjs'

function answer<T extends string | string[]>(value: T | symbol) {
  if (typeof value === 'symbol') {
    p.cancel('已取消创建')
    process.exit(0)
  }
  return value
}

async function main() {
  p.intro('Rengar Admin')
  const selected = answer<string[]>(await p.groupMultiselect<string>({
    message: '请选择项目（空格多选，回车确认）',
    options: { 前端: frontend, 后端: backend },
    selectableGroups: false,
    required: true,
  }))

  let root = '.'
  if (selected.length > 1 && process.argv[2] !== '.') {
    root = answer<string>(await p.text({
      message: '项目根目录',
      initialValue: 'rengar-admin',
      validate: value => validateName(value),
    }))
  }

  const projects: Project[] = []
  for (const { label, value: repo } of [...frontend, ...backend]) {
    if (!selected.includes(repo)) continue
    const dir = answer<string>(await p.text({
      message: label + ' 项目名称',
      initialValue: repo,
      validate(value) {
        if (projects.some(item => item.dir.toLowerCase() === value?.toLowerCase()))
          return '项目目录不能重名'
        return validateName(value, root === '.')
      },
    }))
    projects.push({ repo, dir })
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
    if (repo === 'rengar-admin-fastapi') commands.push('uv sync --locked', 'uv run dev')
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
