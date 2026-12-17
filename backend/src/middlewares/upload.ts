import fs from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import multer from 'multer'
import { env } from '../config/env'
import { AppError } from '../utils/response'

fs.mkdirSync(env.uploadsDir, { recursive: true })

const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png'
    cb(null, `${randomUUID()}${ext}`)
  },
})

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new AppError(400, '仅支持 jpg / png / gif / webp 图片'))
    }
  },
})
