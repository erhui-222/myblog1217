import fs from 'fs'
import { app } from './app'
import { env } from './config/env'

fs.mkdirSync(env.dataDir, { recursive: true })
fs.mkdirSync(env.uploadsDir, { recursive: true })

app.listen(env.port, () => {
  console.log(`myblog API running at http://localhost:${env.port}`)
})
