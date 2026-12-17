import { AppError } from './response'

export function parseId(value: string): number {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, '无效的文章 ID')
  return id
}

export function parsePage(value: unknown, fallback = 1): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : fallback
}

export function parsePageSize(value: unknown, fallback = 10): number {
  const size = Number(value)
  return Number.isInteger(size) && size > 0 && size <= 50 ? size : fallback
}
