# @rengarjs/create-rengar-admin

使用 Node.js 22.18+ 在终端创建 Rengar Admin 项目。

```sh
pnpm create @rengarjs/rengar-admin@latest
# 或
npx @rengarjs/create-rengar-admin@latest
# 或
pnpm dlx @rengarjs/create-rengar-admin@latest
```

前端和后端模板在同一列表分组显示。用方向键移动，空格勾选或取消，回车确认，Ctrl+C 退出。可以任选一个或多个项目。每个项目的目录名默认使用 GitHub 仓库名，可单独修改，不改变模板内部配置。

- 选择一个项目时，直接在当前目录下创建该项目的子目录。
- 选择多个项目时，默认询问根目录，再在其中创建各项目子目录。
- 传入 `.` 使用当前目录作为根目录，跳过根目录提问。已有文件保持原样，项目目录重名时需改名。

```sh
pnpm create @rengarjs/rengar-admin@latest .
```

例如使用上述命令选择 Naive UI、Element Plus 和 FastAPI，默认生成以下目录。

```text
./
├── rengar-admin-naive/
├── rengar-admin-element/
└── rengar-admin-fastapi/
```

脚手架从 GitHub 下载默认分支源码，移除各模板根目录的 `.git`，保留 `.gitignore` 和当前目录已有的 Git 仓库。脚手架不覆盖已有目录，不自动安装依赖。前后端请分别从执行脚手架的目录打开终端，按提示启动。首次启动后端前请参考对应 README 完成环境配置和数据库初始化。

## 本地开发

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm test
pnpm pack --dry-run
```

模板列表在 `src/project.mts`，其中 `value` 对应 RengarJS 组织下的仓库名。
