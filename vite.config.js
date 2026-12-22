import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { PAGES, INFO_SEO, SITE_URL, seoOf } from './src/pages.js'

// Google 애널리틱스 측정 ID. 배포용 빌드에만 넣어서, 개발 중(localhost) 접속은 통계에 안 잡히게 합니다.
const GA_ID = 'G-18H6K843SR'
const gaTag = `
    <!-- Google 애널리틱스 (방문자 통계) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_ID}');
    </script>
  </head>`

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// index.html의 제목, 설명, 대표 주소, 공유 카드 정보를 페이지에 맞게 바꿉니다.
function applySeo(html, id) {
  const { title, description, path } = seoOf(id)
  const url = SITE_URL + path
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
}

// 빌드 후 메뉴마다 dist/<id>/index.html 을 만들고, sitemap.xml / robots.txt / 404.html 을 씁니다.
// (GitHub Pages는 /fortune/ 주소에 dist/fortune/index.html 을 보여 줍니다)
function pagesPlugin() {
  let outDir = 'dist'
  return {
    name: 'menu-pages',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir
    },
    transformIndexHtml(html) {
      return html.replace('</head>', gaTag)
    },
    closeBundle() {
      const base = readFileSync(join(outDir, 'index.html'), 'utf-8')
      const ids = [...PAGES.map((p) => p.id), ...Object.keys(INFO_SEO)]

      writeFileSync(join(outDir, 'index.html'), applySeo(base, 'home'))
      writeFileSync(join(outDir, '404.html'), applySeo(base, 'home'))
      for (const id of ids) {
        mkdirSync(join(outDir, id), { recursive: true })
        writeFileSync(join(outDir, id, 'index.html'), applySeo(base, id))
      }

      const today = new Date().toISOString().slice(0, 10)
      const urls = ['home', ...ids]
        .map((id) => `  <url>\n    <loc>${SITE_URL}${seoOf(id).path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
        .join('\n')
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
      writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
    },
  }
}

export default defineConfig({
  // 메뉴별 주소(/fortune/ 등)에서도 파일을 찾을 수 있게 절대 경로를 씁니다.
  base: '/',
  plugins: [react(), pagesPlugin()],
})
