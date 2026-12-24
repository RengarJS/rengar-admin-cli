# @rengarjs/create-rengar-admin

使用 Node.js 22.18+ 在终端创建 Rengar Admin 项目。

```sh
pnpm create @rengarjs/rengar-admin
# 或
npx @rengarjs/create-rengar-admin@latest
# 或
pnpm dlx @rengarjs/create-rengar-admin@latest
```

用方向键选择模板，回车确认，Ctrl+C 取消。项目名称预填 GitHub 仓库名，可以直接编辑。名称只影响本地目录，保留模板内部的包名和配置。

- 仅前端或仅后端时，直接在当前路径下创建项目目录。
- 同时选择前后端时，先指定根目录，再分别选择模板并确认项目名称。例如选择 Naive UI 和 FastAPI，默认生成以下目录。

```text
rengar-admin/
├── rengar-admin/
└── rengar-admin-python/
```

脚手架从 GitHub 下载默认分支源码，不覆盖已有目录，不自动安装依赖。前后端请分别从执行脚手架的目录打开终端，按提示启动。首次启动后端前请参考对应 README 完成环境配置和数据库初始化。

## 本地开发

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm test
pnpm pack --dry-run
```

模板列表在 `src/project.mts`，其中 `value` 对应 RengarJS 组织下的仓库名。
