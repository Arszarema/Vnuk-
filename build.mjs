import { copyFile, cp, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const distDir = join(root, 'dist')

await rm(distDir, { recursive: true, force: true })
await mkdir(distDir, { recursive: true })

const entries = await readdir(root)
const staticFiles = entries.filter(
  (name) =>
    /^(?:index\.html|mark\.svg|[\w-]+\.(?:css|js))$/.test(name) && !name.includes('.test.'),
)

await Promise.all(staticFiles.map((file) => copyFile(join(root, file), join(distDir, file))))

for (const subdir of ['images', 'audio', 'video']) {
  const srcDir = join(root, 'src', 'assets', subdir)
  try {
    await cp(srcDir, join(distDir, 'src', 'assets', subdir), { recursive: true })
  } catch {
    // Optional asset folder may not exist yet.
  }
}

try {
  await cp(join(root, 'public', 'assets', 'aistudio'), join(distDir, 'assets', 'aistudio'), {
    recursive: true,
  })
} catch {
  // Optional embedded media folder may not exist yet.
}

console.log(`Built static greeting card to dist/ (${staticFiles.length} root files)`)
