# 个人博客系统 实现方案（plan）

| 项目 | 内容 |
| --- | --- |
| 文档 | 个人博客系统实现方案 |
| 版本 | v0.1 |
| 更新日期 | 2026-12-17 |
| 依据 | `memory-bank/prd.md` v1.0 及评审澄清 |

## 0. 前提与假设

已确认的决策：

- 正文采用 Markdown 编辑与渲染
- 文章有草稿/发布两态，保存时选择状态
- 站点设置后台可编辑，含基础信息、关于我内容、联系方式、备案与 SEO
- 管理员账号密码存数据库，后台提供修改密码
- 正文图片存服务端本地目录
- 技术形态为前后端分离 + 数据库

以下细节用户尚未逐条答复，本方案按推荐默认值编写，如有不同以用户确认为准：

1. 文章 URL 用自增 ID（`/post/1`）
2. 删除为软删除（可回收）
3. 摘要为空时自动截取正文前 120 字
4. 增加 `updated_at`，"近 30 天新增"按创建时间统计
5. 本期不做搜索、分类、标签、阅读量
6. 用户端与管理后台是同站点不同路由，共享登录态
7. 预置 3 篇示例文章（含 1 篇草稿）和关于我示例内容
8. 断点：手机 ≤767px、平板 768~1023px、桌面 ≥1024px
9. 性能口径：4G 网络下 LCP ≤ 2s

## 1. 整体架构

四层结构：人用浏览器 → 前端页面 → 后端接口 → 数据与图片。用户端和管理后台属于同一个前端应用，按路由区分；后台接口统一鉴权，公开接口只返回已发布内容。

```mermaid
flowchart LR
    A["访客 / 博主<br/>浏览器"] --> B["前端 React<br/>页面与路由"]
    B --> C["Node API<br/>鉴权与业务接口"]
    C --> D["SQLite 数据库"]
    C --> E["uploads 本地图片目录"]
```

## 2. 技术选型

| 层次 | 选型 | 理由 |
| --- | --- | --- |
| 前端框架 | React + TypeScript + Vite | 组件化拆分页面；TS 提前抓类型和拼写错；Vite 启动打包快 |
| 样式 | Tailwind CSS | 响应式断点直接映射为 sm / md / lg，写起来省事 |
| Markdown | `@uiw/react-md-editor` + `react-markdown` + `remark-gfm` | 后台左写右预览，前台渲染为 HTML |
| 后端 | Node.js + Express + TypeScript | 轻量、接口写起来直白，按四层分层组织 |
| 数据库 | SQLite + Prisma | 单文件数据库，备份即复制文件；Prisma 用代码定义表结构，便于日后换 PostgreSQL |
| 登录 | JWT（httpOnly Cookie）+ bcrypt | 密码哈希后入库，前端不接触明文；Cookie 防 XSS 窃取 |
| 图片 | multer，存服务端 `uploads/`，限制图片类型与单张 ≤5MB | 实现简单，数据库只记文件名 |
| 部署 | Docker Compose + Nginx + Node 容器；备选 Nginx + PM2 | 一键启动，数据卷持久化；不用 Docker 也能跑 |

## 3. 架构规范

1. 前后端只通过 JSON 接口通信；用户端和后台是同一个前端应用的两个区域，不是两套项目。
2. 后端响应统一成 `{ code, message, data }`，前端拿到非 0 就统一弹提示。
3. 后端分四层：路由（哪个地址调谁）→ 控制器（取参数、返结果）→ 服务（业务规则，如"草稿不能在前台显示"）→ 数据层（只碰数据库）。类比餐厅：前厅点单、后厨做菜、仓库管食材。
4. 权限：后台接口统一挂鉴权中间件；前台接口不查登录，但强制只查 `status=published` 且 `deletedAt` 为空。
5. 命名：接口路径用复数名词（`/api/admin/articles`）；表字段用 snake_case；前端组件文件名首字母大写，其他文件小写中划线。
6. 配置：端口、JWT 密钥、数据库路径全进 `.env`；只提交 `.env.example` 当样例，不提交真实密钥。
7. Git：`main` 放稳定版，开发走 `dev`，功能分支 `feature/xxx`。

## 4. 项目目录结构

```
myblog1217/
├─ docs/                      # PRD 等文档
├─ frontend/
│  ├─ src/
│  │  ├─ api/                 # 所有后端请求集中在这里
│  │  ├─ components/          # 导航、卡片、分页、弹窗、Toast
│  │  ├─ layouts/             # SiteLayout / AdminLayout
│  │  ├─ pages/site/          # Home / ArticleDetail / About
│  │  ├─ pages/admin/         # Login / Dashboard / ArticleList /
│  │  │                       # ArticleEdit / Settings / Password
│  │  ├─ router/              # 路由表 + 登录守卫
│  │  ├─ store/               # 登录态、站点设置
│  │  └─ styles/
│  └─ package.json
├─ backend/
│  ├─ src/
│  │  ├─ routes/              # auth / articles / settings / uploads
│  │  ├─ controllers/
│  │  ├─ services/
│  │  ├─ middlewares/         # 鉴权 / 错误处理 / 上传
│  │  ├─ prisma/              # schema.prisma / migrations / seed.ts
│  │  └─ server.ts
│  ├─ uploads/                # 运行时图片，不进 Git
│  ├─ data/                   # SQLite 文件，不进 Git
│  └─ .env.example
├─ docker-compose.yml
└─ README.md
```

## 5. 路由设计

### 浏览器地址（前端）

| 地址 | 页面 | 鉴权 |
| --- | --- | --- |
| `/` | 首页：已发布文章列表 + 分页 | 公开 |
| `/post/:id` | 文章详情：Markdown 渲染 | 公开，草稿返回不存在提示 |
| `/about` | 关于我：读取站点设置 | 公开 |
| `/admin/login` | 登录 | 公开 |
| `/admin` | 仪表盘（文章统计） | 需登录 |
| `/admin/articles` | 文章列表 | 需登录 |
| `/admin/articles/new` | 新增文章 | 需登录 |
| `/admin/articles/:id/edit` | 编辑文章 | 需登录 |
| `/admin/settings` | 站点设置（四个分区） | 需登录 |
| `/admin/password` | 修改密码 | 需登录 |

未登录访问后台页面自动跳转 `/admin/login`。

### 接口地址（后端）

公开：

- `POST /api/auth/login`
- `GET /api/articles?page=&pageSize=`（仅已发布）
- `GET /api/articles/:id`（草稿返回 404）
- `GET /api/settings`（只返回可公开字段）

需登录：

- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PUT /api/auth/password`
- `GET /api/admin/articles?status=all|draft|published&page=`
- `POST /api/admin/articles`
- `GET /api/admin/articles/:id`
- `PUT /api/admin/articles/:id`
- `DELETE /api/admin/articles/:id`（软删除）
- `PUT /api/admin/settings`
- `POST /api/admin/uploads`

图片直出：`GET /uploads/:filename`

## 6. 数据库 Schema

四张表：

- `Admin`：管理员账号，密码哈希后存储。
- `Article`：文章主体，含内容和状态字段；软删除就是给 `deleted_at` 填时间，查询时滤掉，相当于扔进回收站而不是碎纸机。
- `Setting`：站点设置，只有一行，存博客名、简介、头像、关于我、备案与 SEO。
- `ContactLink`：联系方式，可有多条，挂在 `Setting` 下。

```prisma
model Admin {
  id           Int      @id @default(autoincrement())
  username     String   @unique
  passwordHash String   @map("password_hash")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")
  @@map("admins")
}

model Article {
  id          Int       @id @default(autoincrement())
  title       String
  summary     String?
  content     String
  status      String    @default("draft")
  publishedAt DateTime? @map("published_at")
  deletedAt   DateTime? @map("deleted_at")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  @@map("articles")
}

model Setting {
  id            Int           @id @default(1)
  siteName      String        @map("site_name")
  tagline       String?
  avatar        String?
  aboutName     String?       @map("about_name")
  aboutContent  String?       @map("about_content")
  contactEmail  String?       @map("contact_email")
  githubUrl     String?       @map("github_url")
  icpNumber     String?       @map("icp_number")
  seoTitle      String?       @map("seo_title")
  seoDescription String?      @map("seo_description")
  contacts      ContactLink[]
  updatedAt     DateTime      @updatedAt @map("updated_at")
  @@map("settings")
}

model ContactLink {
  id        Int     @id @default(autoincrement())
  label     String
  url       String
  settingId Int     @map("setting_id")
  setting   Setting @relation(fields: [settingId], references: [id], onDelete: Cascade)
  @@map("contact_links")
}
```

## 7. 实现步骤

1. **搭地基**：前后端脚手架、TypeScript/ESLint、Prisma 连 SQLite、统一响应与报错、`.env.example`。产出：能跑起来的空壳。
2. **建表 + 种子数据**：写 schema、迁移建表，插入默认管理员、默认站点设置、3 篇示例文章（含 1 篇草稿）。
3. **后端接口**：登录/改密 → 文章 CRUD 与状态 → 站点设置 → 图片上传，每写一组接口就用 curl 验一遍。
4. **前端骨架**：路由表、登录守卫、两套布局、API 封装、Toast/空状态组件、响应式样式基线。
5. **用户端三页**：首页列表分页、详情 Markdown 渲染与不存在提示、关于我读站点设置。
6. **后台五页**：登录、仪表盘（三个统计指标）、文章列表/编辑（保存时选草稿或发布）、站点设置四分区、改密。
7. **安全收尾**：密码哈希、Cookie 有效期、图片类型大小校验、Markdown 的 XSS 过滤、草稿前台拦截、软删除查询过滤。
8. **验收部署**：按 PRD 逐条走查、三档断点看一遍、测 LCP、Docker Compose 起服务、配 HTTPS 和备份。

## 8. 部署方案

推荐一台服务器 + Docker Compose：Nginx 容器托管前端构建产物，并把 `/api`、`/uploads` 转发给 Node 容器；SQLite 文件和 `uploads/` 用数据卷持久化，换容器不丢数据。

流程：本地 `npm run build` → 服务器拉代码 → `docker compose up -d` → 配域名解析 → Let's Encrypt 上 HTTPS。

备份：每天打包 `backend/data/*.db` 和 `backend/uploads/` 到对象存储或另一台机器；改表结构前先备份。

省事版：Express 直接托管前端 `dist`，PM2 守护进程，Nginx 只做反向代理和 HTTPS。
