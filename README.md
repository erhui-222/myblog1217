# 个人博客系统

前后端分离的个人博客：用户端含首页、文章详情、关于我；后台含登录、仪表盘、文章管理、站点设置、修改密码。

## 本地开发

```bash
# 后端
cd backend
cp .env.example .env          # Windows 可手动复制并按需修改
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev                   # http://localhost:4000

# 前端（另开一个终端）
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

默认管理员：`admin` / `admin123`。首次部署请务必通过环境变量修改密码与 JWT 密钥。

## 常用命令

```bash
# 后端
npm run build                 # 编译到 dist/
npm run start                 # 运行编译产物
npm run seed                  # 灌入默认管理员、站点设置与示例文章
npx prisma migrate dev        # 开发环境建表/迁移
npx prisma migrate deploy     # 生产环境迁移

# 前端
npm run build                 # 产出 dist/
npm run lint                  # TypeScript 检查
```

## 冒烟测试

后端启动后，在项目根目录执行：

```bash
node scripts/smoke.mjs
```

会验证公开列表、站点设置、登录、后台文章列表与仪表盘统计。

## Docker 部署

```bash
docker compose up -d --build
```

访问 `http://服务器IP:8080`。生产环境建议在 compose 同目录放 `.env`，设置：

```env
JWT_SECRET=your-long-random-secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-strong-password
CORS_ORIGIN=https://your-domain.com
COOKIE_SECURE=true
```

启用 HTTPS 后把 `COOKIE_SECURE` 设为 `true`；本地 HTTP 演示保持 `false`，否则浏览器不会保存登录 Cookie。

数据与图片通过卷挂在 `backend/data/` 和 `backend/uploads/`，重建容器不会丢失。域名与 HTTPS 由外层反向代理（如 Nginx + Let's Encrypt）处理；前端 Nginx 已把 `/api` 与 `/uploads` 转发到后端服务。

## 项目文档

- `memory-bank/prd.md`：产品需求
- `memory-bank/plan.md`：实现方案
- `workbuddy.md`：AI 协作约定
