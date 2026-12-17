import { Router } from 'express'
import { upload } from '../middlewares/upload'
import { AppError, ok } from '../utils/response'

export const uploadRouter = Router()

uploadRouter.post('/', upload.single('file'), (req, res) => {
  if (!req.file) throw new AppError(400, '未收到图片文件')
  ok(res, { url: `/uploads/${req.file.filename}` }, '上传成功')
})
