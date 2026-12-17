import { Router } from 'express'
import { prisma } from '../prisma/client'
import { asyncHandler, ok } from '../utils/response'

export const publicSettingsRouter = Router()
export const adminSettingsRouter = Router()

interface ContactInput {
  label?: string
  url?: string
}

interface SettingsInput {
  siteName?: string
  tagline?: string
  avatar?: string
  aboutName?: string
  aboutContent?: string
  contactEmail?: string
  githubUrl?: string
  icpNumber?: string
  seoTitle?: string
  seoDescription?: string
  contacts?: ContactInput[]
}

async function ensureSetting() {
  const existing = await prisma.setting.findUnique({ where: { id: 1 } })
  if (existing) return existing
  return prisma.setting.create({ data: { id: 1, siteName: '个人博客' } })
}

publicSettingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const setting = await ensureSetting()
    const contacts = await prisma.contactLink.findMany({
      where: { settingId: 1 },
      orderBy: { id: 'asc' },
      select: { id: true, label: true, url: true },
    })
    ok(res, {
      siteName: setting.siteName,
      tagline: setting.tagline || '',
      avatar: setting.avatar || '',
      aboutName: setting.aboutName || '',
      aboutContent: setting.aboutContent || '',
      contactEmail: setting.contactEmail || '',
      githubUrl: setting.githubUrl || '',
      icpNumber: setting.icpNumber || '',
      seoTitle: setting.seoTitle || '',
      seoDescription: setting.seoDescription || '',
      contacts,
    })
  }),
)

adminSettingsRouter.put(
  '/',
  asyncHandler(async (req, res) => {
    const body = (req.body || {}) as SettingsInput
    await ensureSetting()
    const contacts = (Array.isArray(body.contacts) ? body.contacts : [])
      .filter((item) => item.label?.trim() && item.url?.trim())
      .map((item) => ({ label: item.label!.trim(), url: item.url!.trim() }))
    await prisma.$transaction([
      prisma.setting.update({
        where: { id: 1 },
        data: {
          siteName: body.siteName?.trim() || '个人博客',
          tagline: body.tagline?.trim() || null,
          avatar: body.avatar?.trim() || null,
          aboutName: body.aboutName?.trim() || null,
          aboutContent: body.aboutContent || null,
          contactEmail: body.contactEmail?.trim() || null,
          githubUrl: body.githubUrl?.trim() || null,
          icpNumber: body.icpNumber?.trim() || null,
          seoTitle: body.seoTitle?.trim() || null,
          seoDescription: body.seoDescription?.trim() || null,
        },
      }),
      prisma.contactLink.deleteMany({ where: { settingId: 1 } }),
    ])
    if (contacts.length > 0) {
      await prisma.contactLink.createMany({
        data: contacts.map((item) => ({ ...item, settingId: 1 })),
      })
    }
    ok(res, null, '保存成功')
  }),
)
