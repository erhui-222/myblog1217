# workbuddy.md — 个人博客系统项目约定

本文件是 AI 在本项目中干活时的行为约定，不是产品需求本身。每次接手任务先读完下面三份文件再动手：

1. `memory-bank/prd.md` — 产品需求，需求边界以它为准
2. `memory-bank/plan.md` — 实现方案，技术选型与实施顺序以它为准
3. 本文件 — 干活时的硬规则与红线

## 0. 权威与边界

- 用户**已确认的决策不可自行推翻**：Markdown 正文、草稿/发布两态（保存时选状态）、站点设置后台可编辑（基础信息 + 关于我 + 联系方式 + 备案与 SEO）、管理员账号密码存数据库且支持改密、图片存服务端本地目录、前后端分离 + 数据库。
- `plan.md` 第 0 节列的 9 项是**推荐默认值**，不是用户逐条确认的需求。按它们执行即可，但不要当成"主人定的规矩"到处引用；用户一旦改主意，必须同步修改 `prd.md`、`plan.md` 和本文件。
- 不主动增加需求外功能：搜索、分类、标签、评论、阅读量、多博主、角色分级、草稿定时发布，本期都不做。
- 文档和代码里写的"铁律/建议"如果和 `prd.md` 冲突，以 `prd.md` 为准；拿不准就问用户，不要自行发挥。

## 1. 项目一句话

一个单博主的个人博客：用户端有首页、文章详情、关于我；后台有登录、仪表盘、文章管理、站点设置、修改密码。用户端与后台是同一个前端应用的两个路由区域，共享登录态。

## 2. 技术选型（固定，不随意更换）

| 层次 | 选型 |
| --- | --- |
| 前端 | React + TypeScript + Vite + Tailwind CSS |
| Markdown | `@uiw/react-md-editor`（编辑）+ `react-markdown` + `remark-gfm`（渲染） |
| 后端 | Node.js + Express + TypeScript，路由 → 控制器 → 服务 → 数据层四层 |
| 数据库 | SQLite + Prisma |
| 登录 | JWT 放 httpOnly Cookie，密码 bcrypt 哈希 |
| 图片 | multer 上传到本地 `uploads/`，限制图片类型与单张 ≤5MB |
| 部署 | Docker Compose + Nginx + Node 容器；备选 Nginx + PM2 |

## 3. 工作约定

- 按 `plan.md` 第 7 节的 8 步推进：**搭地基 → 建表与种子数据 → 后端接口 → 前端骨架 → 用户端三页 → 后台五页 → 安全收尾 → 验收部署**。一次只推进当前步，做完说明产物和验证方式，再进入下一步。
- 中文交流，用通俗语言解释；先读实际文件再改，不凭印象写代码。
- 每步结束检查：`prd.md` / `plan.md` / 本文件是否需要同步更新；有价值的技术决定追加到 `.workbuddy/memory/YYYY-MM-DD.md`（追加，不覆盖）。
- 遇到方案未覆盖的选择：小决定按推荐默认值做并注明；影响产品边界的歧义先问用户。
- 代码提交前跑 lint 和 build；不提交 `.env`、数据库文件、`uploads/` 内容。

## 4. 目录职责

```
frontend/src/api/         所有后端请求，组件里不直接发 fetch
frontend/src/components/  通用组件（导航、卡片、分页、弹窗、Toast）
frontend/src/layouts/     SiteLayout / AdminLayout
frontend/src/pages/site/  Home / ArticleDetail / About
frontend/src/pages/admin/ Login / Dashboard / ArticleList / ArticleEdit / Settings / Password
frontend/src/router/      路由表 + 登录守卫
frontend/src/store/       登录态、站点设置
backend/src/routes/       只声明地址到控制器的映射
backend/src/controllers/  只取参数、返结果
backend/src/services/     业务规则（草稿不可前台可见、统计口径等）
backend/src/middlewares/  鉴权、统一错误处理、上传
backend/src/prisma/       schema.prisma / migrations / seed.ts
backend/uploads/          运行时图片，不进 Git
backend/data/             SQLite 文件，不进 Git
```

## 5. 接口与权限硬规则

- 响应统一 `{ code, message, data }`；前端拿到非 0 统一提示。
- 公开接口：`POST /api/auth/login`、`GET /api/articles`（仅已发布、分页）、`GET /api/articles/:id`（草稿返回 404）、`GET /api/settings`（字段白名单）。
- 后台接口统一挂鉴权中间件：`/api/admin/**` 和改密、登出、`/api/auth/me`；未登录写操作必须被拒绝。
- 文章详情按自增 ID 访问，形如 `/post/1`；前台不暴露草稿。
- 图片通过 `GET /uploads/:filename` 直出。

## 6. 数据模型要点

- `Article`：`title`、`summary`（可空，前台自动截取正文前 120 字）、`content`（Markdown 原文）、`status`（`draft`/`published`）、`publishedAt`、`deletedAt`、`createdAt`、`updatedAt`。
- 删除一律软删除：写 `deleted_at`，任何查询都要过滤；不做物理删除。
- "近 30 天新增"按 `createdAt` 统计；仪表盘三个指标：文章总数、近 30 天新增、最近发布时间。
- `Setting` 只有一行，含站名、简介、头像、关于我内容、备案与 SEO；联系方式放 `ContactLink` 子表，可多条。
- `Admin` 存用户名和 `password_hash`，不存明文。

## 7. 安全红线

- 密码必须 bcrypt 哈希；前端不得出现明文密码或密钥。
- `.env` 不提交，只提交 `.env.example`；端口、JWT 密钥、数据库路径全部走环境变量。
- 公开文章查询强制 `status = published` 且 `deletedAt IS NULL`；草稿与不存在文章对外一律 404。
- Markdown 渲染必须做 XSS 过滤；未经净化的内容禁止直接注入 HTML。
- 上传文件校验 MIME 与大小、重命名后存储，防目录穿越；上传的文件永不执行。
- 站点设置公开接口只返回白名单字段，不返回任何管理侧信息。
- 图片与媒体元素 `max-width: 100%`；响应式断点为 ≤767 / 768~1023 / ≥1024。

## 8. 常用命令（脚手架建好后按实际脚本校准）

```
frontend:  npm run dev        # 本地开发
           npm run build      # 产出 dist/
           npm run lint       # 提交前检查
backend:   npm run dev        # 本地接口服务
           npx prisma migrate dev
           npx prisma db seed # 灌入默认管理员、站点设置、3 篇示例文章
root:      docker compose up -d
           docker compose down
```

## 9. 完成定义

一步算完成，必须同时满足：功能按 `prd.md` 可验收、本地能跑通并有验证记录、相关文档已同步、没有提交密钥或运行时数据。做不到就如实说明卡点，不要把待办说成完成。
