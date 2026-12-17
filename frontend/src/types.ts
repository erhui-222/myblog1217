export interface AdminUser {
  id: number
  username: string
}

export interface ArticleStatus {
  status: 'draft' | 'published'
}

export interface ArticleListItem extends ArticleStatus {
  id: number
  title: string
  summary: string
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ArticleDetail extends ArticleListItem {
  content: string
}

export interface PagedArticles<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ContactLink {
  id: number
  label: string
  url: string
}

export interface SiteSetting {
  siteName: string
  tagline: string
  avatar: string
  aboutName: string
  aboutContent: string
  contactEmail: string
  githubUrl: string
  icpNumber: string
  seoTitle: string
  seoDescription: string
  contacts: ContactLink[]
}

export interface DashboardStats {
  total: number
  recent30: number
  lastPublishedAt: string | null
}

export interface ApiResult<T> {
  code: number
  message: string
  data: T
}
