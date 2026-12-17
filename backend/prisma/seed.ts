import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const username = process.env.ADMIN_USERNAME || 'admin'
  const password = process.env.ADMIN_PASSWORD || 'admin123'
  const passwordHash = await bcrypt.hash(password, 10)

  const existingAdmin = await prisma.admin.findUnique({ where: { username } })
  if (!existingAdmin) {
    await prisma.admin.create({ data: { username, passwordHash } })
  }

  await prisma.setting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: '我的个人博客',
      tagline: '记录技术、生活与思考',
      avatar: '',
      aboutName: '博主',
      aboutContent: '你好，欢迎来到我的博客。这里用来记录学习、工作和生活中的所见所想。',
      contactEmail: 'hello@example.com',
      githubUrl: 'https://github.com/',
      icpNumber: '',
      seoTitle: '我的个人博客',
      seoDescription: '个人技术博客，记录与分享。',
    },
  })

  if ((await prisma.contactLink.count()) === 0) {
    await prisma.contactLink.createMany({
      data: [
        { label: '邮箱', url: 'mailto:hello@example.com', settingId: 1 },
        { label: 'GitHub', url: 'https://github.com/', settingId: 1 },
      ],
    })
  }

  if ((await prisma.article.count()) === 0) {
    await prisma.article.createMany({
      data: [
        {
          title: '欢迎来到我的博客',
          summary: '这是第一篇示例文章，用来展示首页列表和文章详情的排版效果。',
          content:
            '# 欢迎\n\n这是第一篇示例文章，展示 **Markdown** 正文渲染效果。\n\n- 支持标题、列表、引用\n- 支持代码块与表格\n\n```js\nconsole.log("hello, blog")\n```\n',
          status: 'published',
          publishedAt: new Date(),
        },
        {
          title: '如何用 Markdown 写文章',
          summary: '简单介绍常用的 Markdown 语法。',
          content:
            '# Markdown 速查\n\n## 标题\n\n使用 `#` 开头。\n\n## 强调\n\n**加粗** 和 *斜体*。\n\n> 引用一句话。\n',
          status: 'published',
          publishedAt: new Date(),
        },
        {
          title: '一篇还没发布的草稿',
          summary: '这篇是草稿，只会在后台看到。',
          content: '# 草稿\n\n这篇内容还没有发布，访客看不到。',
          status: 'draft',
          publishedAt: null,
        },
      ],
    })
  }

  console.log('seed finished')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
