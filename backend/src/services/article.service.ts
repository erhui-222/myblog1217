import type { Article } from '@prisma/client'
import { prisma } from '../prisma/client'
import { AppError } from '../utils/response'

export type ArticleStatus = 'draft' | 'published'

export interface ArticleInput {
  title: string
  summary?: string
  content: string
  status: ArticleStatus
}

function excerpt(content: string): string {
  return content
    .replace(/[#*`>_\-\[\]()!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

function toItem(article: Article) {
  return {
    id: article.id,
    title: article.title,
    summary: article.summary?.trim() || excerpt(article.content),
    status: article.status,
    publishedAt: article.publishedAt ? article.publishedAt.toISOString() : null,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  }
}

function toDetail(article: Article) {
  return { ...toItem(article), content: article.content }
}

function validate(input: ArticleInput) {
  if (!input.title?.trim()) throw new AppError(400, '标题不能为空')
  if (!input.content?.trim()) throw new AppError(400, '正文不能为空')
  if (input.status !== 'draft' && input.status !== 'published') {
    throw new AppError(400, '状态只能是 draft 或 published')
  }
}

function normalizeStatus(value: unknown): ArticleStatus | 'all' {
  return value === 'draft' || value === 'published' ? value : 'all'
}

export async function listPublic(page: number, pageSize: number) {
  const where = { status: 'published', deletedAt: null }
  const [rows, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.article.count({ where }),
  ])
  return { items: rows.map(toItem), total, page, pageSize }
}

export async function getPublic(id: number) {
  const article = await prisma.article.findFirst({ where: { id, status: 'published', deletedAt: null } })
  if (!article) throw new AppError(404, '文章不存在')
  return toDetail(article)
}

export async function listAdmin(page: number, pageSize: number, status: unknown) {
  const normalized = normalizeStatus(status)
  const where = {
    deletedAt: null,
    ...(normalized === 'all' ? {} : { status: normalized }),
  }
  const [rows, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { id: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.article.count({ where }),
  ])
  return { items: rows.map(toItem), total, page, pageSize }
}

export async function getAdmin(id: number) {
  const article = await prisma.article.findFirst({ where: { id, deletedAt: null } })
  if (!article) throw new AppError(404, '文章不存在')
  return toDetail(article)
}

export async function createArticle(input: ArticleInput) {
  validate(input)
  const article = await prisma.article.create({
    data: {
      title: input.title.trim(),
      summary: input.summary?.trim() || null,
      content: input.content,
      status: input.status,
      publishedAt: input.status === 'published' ? new Date() : null,
    },
  })
  return toDetail(article)
}

export async function updateArticle(id: number, input: ArticleInput) {
  validate(input)
  const existing = await prisma.article.findFirst({ where: { id, deletedAt: null } })
  if (!existing) throw new AppError(404, '文章不存在')
  let publishedAt = existing.publishedAt
  if (input.status === 'published' && !publishedAt) publishedAt = new Date()
  if (input.status === 'draft') publishedAt = null
  const article = await prisma.article.update({
    where: { id },
    data: {
      title: input.title.trim(),
      summary: input.summary?.trim() || null,
      content: input.content,
      status: input.status,
      publishedAt,
    },
  })
  return toDetail(article)
}

export async function deleteArticle(id: number) {
  const existing = await prisma.article.findFirst({ where: { id, deletedAt: null } })
  if (!existing) throw new AppError(404, '文章不存在')
  await prisma.article.update({ where: { id }, data: { deletedAt: new Date() } })
  return { id }
}

export async function stats() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const [total, recent30, latest] = await Promise.all([
    prisma.article.count({ where: { deletedAt: null } }),
    prisma.article.count({ where: { deletedAt: null, createdAt: { gte: thirtyDaysAgo } } }),
    prisma.article.findFirst({
      where: { deletedAt: null, status: 'published' },
      orderBy: { publishedAt: 'desc' },
      select: { publishedAt: true },
    }),
  ])
  return {
    total,
    recent30,
    lastPublishedAt: latest?.publishedAt?.toISOString() ?? null,
  }
}
