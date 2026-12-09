import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const MAX_ASSET_BYTES = 250 * 1024 // 250 KB per image asset
const assetsDir = join(process.cwd(), 'public', 'assets')
const indexHtmlPath = join(process.cwd(), 'index.html')

const errors = []

// 1. Enforce asset size budget in public/assets/
for (const file of readdirSync(assetsDir)) {
  if (file.startsWith('.')) continue
  const fullPath = join(assetsDir, file)
  const size = statSync(fullPath).size
  if (size > MAX_ASSET_BYTES) {
    errors.push(
      `public/assets/${file} is ${(size / 1024).toFixed(0)} KB (limit: ${MAX_ASSET_BYTES / 1024} KB). Compress to WebP/JPEG before committing.`
    )
  }
}

// 2. Enforce locally bundled fonts (no remote Google Fonts blocking first paint)
const indexHtml = readFileSync(indexHtmlPath, 'utf8')
if (indexHtml.includes('fonts.googleapis.com')) {
  errors.push(
    'index.html references fonts.googleapis.com. Bundle fonts locally via @fontsource-variable/geist instead.'
  )
}

if (errors.length > 0) {
  console.error('Asset & font budget check failed:\n- ' + errors.join('\n- '))
  process.exit(1)
}

console.log('Asset & font budget check passed.')
