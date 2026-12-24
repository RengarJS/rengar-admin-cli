import { lstatSync } from 'node:fs'
import { mkdtemp, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { downloadTemplate } from 'giget'

export const frontend = [
  { label: 'Naive UI', value: 'rengar-admin-naive' },
  { label: 'Element Plus', value: 'rengar-admin-element' },
  { label: 'Ant Design Vue Next', value: 'rengar-admin-antv-next' },
  { label: 'Shadcn Vue', value: 'rengar-admin-shadcn' },
]

export const backend = [
  { label: 'NestJS', value: 'rengar-admin-nestjs' },
  { label: 'FastAPI', value: 'rengar-admin-fastapi' },
  { label: 'Spring Boot', value: 'rengar-admin-springboot' },
]

export function validateName(name = '', checkExists = true) {
  if (!/^[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u.test(name) || name.endsWith('.'))
    return '请输入有效目录名，可包含文字、数字、点、短横线和下划线'
  if (checkExists && lstatSync(name, { throwIfNoEntry: false }))
    return '目录已存在，请换一个名称'
}

export type Project = { repo: string, dir: string }

export async function createProject(root: string, projects: Project[],
  download: (source: string, options: { dir: string }) => Promise<unknown> = downloadTemplate) {
  function checkTargets() {
    const names = new Set<string>()
    if (root !== '.') {
      const error = validateName(root)
      if (error) throw new Error(error)
    }
    for (const { dir } of projects) {
      const error = validateName(dir, root === '.')
      if (error) throw new Error(dir + '：' + error)
      const key = dir.toLowerCase()
      if (names.has(key)) throw new Error('项目目录不能重名')
      names.add(key)
    }
  }

  checkTargets()
  const temp = await mkdtemp('.rengar-')
  try {
    for (const { repo, dir } of projects) {
      const target = join(temp, dir)
      await download('github:RengarJS/' + repo, { dir: target })
      await rm(join(target, '.git'), { recursive: true, force: true })
    }
    checkTargets()
    if (root !== '.') {
      await rename(temp, root)
      return
    }
    for (const { dir } of projects) {
      await rename(join(temp, dir), dir)
    }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}
