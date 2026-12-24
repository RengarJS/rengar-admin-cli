import { lstatSync } from 'node:fs'
import { mkdtemp, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { downloadTemplate } from 'giget'

export const frontend = [
  { label: 'Naive UI', value: 'rengar-admin' },
  { label: 'Element Plus', value: 'rengar-admin-element' },
  { label: 'Ant Design Vue Next', value: 'rengar-admin-antv-next' },
  { label: 'Shadcn Vue', value: 'rengar-admin-shadcn' },
]

export const backend = [
  { label: 'NestJS', value: 'rengar-admin-nestjs' },
  { label: 'FastAPI', value: 'rengar-admin-python' },
  { label: 'Spring Boot', value: 'rengar-admin-springboot' },
]

export function validateName(name = '', root = true) {
  if (!/^[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u.test(name) || name.endsWith('.'))
    return '请输入有效目录名，可包含文字、数字、点、短横线和下划线'
  if (root && lstatSync(name, { throwIfNoEntry: false }))
    return '目录已存在，请换一个名称'
}

export type Project = { repo: string, dir: string }

export async function createProject(root: string, projects: Project[],
  download: (source: string, options: { dir: string }) => Promise<unknown> = downloadTemplate) {
  const error = validateName(root)
  if (error) throw new Error(error)
  const temp = await mkdtemp('.rengar-')
  try {
    for (const { repo, dir } of projects) {
      await download('github:RengarJS/' + repo, { dir: join(temp, dir) })
    }
    const conflict = validateName(root)
    if (conflict) throw new Error(conflict)
    await rename(temp, root)
  } catch (error) {
    await rm(temp, { recursive: true, force: true })
    throw error
  }
}
