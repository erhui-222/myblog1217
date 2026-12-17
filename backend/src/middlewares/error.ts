import type { ErrorRequestHandler } from 'express'
import multer from 'multer'
import { AppError, fail } from '../utils/response'

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error('[error]', err)
  if (err instanceof AppError) {
    fail(res, err.status, err.message)
    return
  }
  if (err instanceof multer.MulterError) {
    fail(res, 400, err.code === 'LIMIT_FILE_SIZE' ? '图片不能超过 5MB' : '图片上传失败')
    return
  }
  if (err && typeof err === 'object' && 'code' in err && (err as { code?: string }).code === 'P2025') {
    fail(res, 404, '记录不存在')
    return
  }
  fail(res, 500, '服务器内部错误')
}
