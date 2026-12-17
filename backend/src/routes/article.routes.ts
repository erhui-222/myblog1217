import { Router } from 'express'
import {
  createArticle,
  deleteArticle,
  getAdmin,
  getPublic,
  listAdmin,
  listPublic,
  updateArticle,
} from '../services/article.service'
import type { ArticleInput } from '../services/article.service'
import { asyncHandler, ok } from '../utils/response'
import { parseId, parsePage, parsePageSize } from '../utils/id'

export const publicArticleRouter = Router()
export const adminArticleRouter = Router()

publicArticleRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = parsePage(req.query.page)
    const pageSize = parsePageSize(req.query.pageSize)
    ok(res, await listPublic(page, pageSize))
  }),
)

publicArticleRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    ok(res, await getPublic(parseId(req.params.id)))
  }),
)

adminArticleRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = parsePage(req.query.page)
    const pageSize = parsePageSize(req.query.pageSize)
    ok(res, await listAdmin(page, pageSize, req.query.status))
  }),
)

adminArticleRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    ok(res, await getAdmin(parseId(req.params.id)))
  }),
)

adminArticleRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    ok(res, await createArticle(req.body as ArticleInput), '创建成功')
  }),
)

adminArticleRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    ok(res, await updateArticle(parseId(req.params.id), req.body as ArticleInput), '保存成功')
  }),
)

adminArticleRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    ok(res, await deleteArticle(parseId(req.params.id)), '删除成功')
  }),
)
