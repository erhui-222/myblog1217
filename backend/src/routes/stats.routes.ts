import { Router } from 'express'
import { stats } from '../services/article.service'
import { asyncHandler, ok } from '../utils/response'

export const statsRouter = Router()

statsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    ok(res, await stats())
  }),
)
