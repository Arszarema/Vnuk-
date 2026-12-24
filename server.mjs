import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { access, readFile, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

const allowedFilePattern =
  /^(?:index\.html|mark\.svg|[\w-]+\.(?:css|js)|(?:images|src\/assets\/images)\/[\w.-]+\.(?:webp|jpg|jpeg|png)|src\/assets\/audio\/[\w.-]+\.(?:mp3|m4a|aac|wav|ogg|flac)|src\/assets\/video\/[\w.-]+\.(?:mp4|webm)|assets\/aistudio\/[\w.-]+\.(?:mp3|m4a|aac|wav|ogg|flac|mp4|webm|webp|jpg|jpeg|png)|fonts\/[\w-]+\.woff2)$/

const rootDir = process.cwd()
const distDir = join(rootDir, 'dist')

async function resolveBaseDir() {
  if (process.env.NODE_ENV === 'production') {
    try {
      await access(join(distDir, 'index.html'))
      return distDir
    } catch {
      return rootDir
    }
  }
  return rootDir
}

const baseDir = await resolveBaseDir()
const port = Number(process.env.PORT || 3000)
const host = '0.0.0.0'

async function resolveAssetPath(file) {
  const primary = join(baseDir, file)
  try {
    await access(primary)
    return primary
  } catch {
    if (file.startsWith('assets/aistudio/')) {
      return join(rootDir, 'public', file)
    }
    return primary
  }
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    res.end()
    return
  }

  let pathname = '/'
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname
  } catch {
    res.writeHead(400)
    res.end()
    return
  }

  const file = pathname === '/' ? 'index.html' : pathname.slice(1)
  if (!allowedFilePattern.test(file) || file.includes('..')) {
    res.writeHead(404)
    res.end()
    return
  }

  const filePath = await resolveAssetPath(file)
  try {
    const fileStat = await stat(filePath)
    const contentType = contentTypes[extname(file).toLowerCase()] || 'application/octet-stream'
    const rangeHeader = req.headers.range
    const isStreamable = contentType.startsWith('audio/') || contentType.startsWith('video/')
    const isMedia = isStreamable || contentType.startsWith('image/')
    const cacheControl = isMedia
      ? 'public, max-age=31536000, immutable'
      : 'no-cache'

    if (isStreamable && rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader)
      if (match) {
        const total = fileStat.size
        let start
        let end
        if (!match[1] && match[2]) {
          // RFC 7233 suffix-byte-range-spec (used by iOS Safari AVPlayer probes)
          const suffixLength = Number(match[2])
          start = Math.max(0, total - suffixLength)
          end = total - 1
        } else {
          start = match[1] ? Number(match[1]) : 0
          end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1
        }
        if (start >= total || start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` })
          res.end()
          return
        }
        res.writeHead(206, {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Cache-Control': cacheControl,
          'X-Content-Type-Options': 'nosniff',
          'Content-Length': end - start + 1,
        })
        if (req.method === 'HEAD') {
          res.end()
          return
        }
        createReadStream(filePath, { start, end }).pipe(res)
        return
      }
    }

    if (isStreamable) {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': fileStat.size,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
        'Accept-Ranges': 'bytes',
      })
      if (req.method === 'HEAD') {
        res.end()
        return
      }
      createReadStream(filePath).pipe(res)
      return
    }

    const data = await readFile(filePath)
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': data.byteLength,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404)
    res.end()
  }
})

server.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}/`)
})
