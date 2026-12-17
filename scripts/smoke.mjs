const base = process.env.SMOKE_BASE || 'http://localhost:4000'

async function check(label, path, options = {}) {
  const response = await fetch(`${base}${path}`, options)
  const text = await response.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  if (!response.ok || body?.code !== 0) throw new Error(`${label} failed: ${response.status} ${text}`)
  console.log(`ok  ${label}`)
  return { response, body }
}

async function main() {
  await check('公开文章列表', '/api/articles?page=1&pageSize=10')
  await check('站点设置', '/api/settings')
  const login = await check('管理员登录', '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'admin123',
    }),
  })
  const cookie = login.response.headers.get('set-cookie')?.split(';')[0]
  if (!cookie) throw new Error('登录未返回 Cookie')
  const headers = { Cookie: cookie }
  await check('后台文章列表', '/api/admin/articles', { headers })
  await check('仪表盘统计', '/api/admin/stats', { headers })

  const created = await check('创建草稿', '/api/admin/articles', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '冒烟测试草稿', content: '# 测试\n这是冒烟测试内容。', status: 'draft' }),
  })
  const id = created.body.data.id
  const publicList = await check('公开列表', '/api/articles?page=1&pageSize=50')
  if (publicList.body.data.items.some((item) => item.id === id)) {
    throw new Error('草稿不应出现在公开列表')
  }
  await check('后台读取草稿', `/api/admin/articles/${id}`, { headers })
  await check('发布文章', `/api/admin/articles/${id}`, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '冒烟测试文章', content: '# 测试\n这是冒烟测试内容。', status: 'published' }),
  })
  await check('前台文章详情', `/api/articles/${id}`)
  await check('软删除文章', `/api/admin/articles/${id}`, { method: 'DELETE', headers })
  const deletedDetail = await fetch(`${base}/api/articles/${id}`)
  if (deletedDetail.status !== 404) throw new Error('软删除后前台应返回 404')

  const settings = await check('读取站点设置', '/api/settings')
  await check('保存站点设置', '/api/admin/settings', {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(settings.body.data),
  })

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  )
  const form = new FormData()
  form.append('file', new Blob([png], { type: 'image/png' }), 'pixel.png')
  const uploaded = await check('图片上传', '/api/admin/uploads', { method: 'POST', headers, body: form })
  if (!uploaded.body.data.url?.startsWith('/uploads/')) throw new Error('上传未返回图片地址')

  console.log('smoke test passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
