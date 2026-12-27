/**
 * Genera las páginas públicas que pide Google Play, a partir de
 * src/content/legal.ts (el mismo texto que muestra la app):
 *   docs/privacy.html         → "Privacy policy URL"
 *   docs/delete-account.html  → "Delete account URL" (sección Data safety)
 *   docs/index.html           → portada con los dos enlaces
 * La carpeta docs/ se puede publicar gratis con GitHub Pages.
 *
 *   npm run legal:pages            genera los archivos
 *   node scripts/legal-pages.ts --check   falla si no están al día
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import {
  deleteAccountPage,
  LEGAL_LAST_UPDATED,
  PRIVACY_POLICY_VERSION,
  privacyPolicy,
  type LegalSection,
} from '../src/content/legal.ts'

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function page(title: string, intro: string, sections: LegalSection[]): string {
  const body = sections
    .map((s) => {
      const content = s.steps
        ? `<ol>${s.paragraphs.map((p) => `<li>${escape(p)}</li>`).join('')}</ol>`
        : s.paragraphs.map((p) => `<p>${escape(p)}</p>`).join('\n')
      return `<section>\n<h2>${escape(s.heading)}</h2>\n${content}\n</section>`
    })
    .join('\n')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} · Little Explorers</title>
<style>
  body { margin: 0; font: 17px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; color: #2b2d42; background: #eaf7ff; }
  main { max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }
  article { background: #fff; border-radius: 24px; padding: 8px 28px 28px; }
  h1 { font-size: 1.9rem; margin: 24px 0 8px; }
  h2 { font-size: 1.2rem; margin: 28px 0 4px; }
  a { color: #1b6fd1; }
  .meta { color: #5c6178; font-size: 0.95rem; }
  nav { margin-bottom: 16px; }
</style>
</head>
<body>
<main>
<nav><a href="index.html">Little Explorers</a></nav>
<article>
<h1>${escape(title)}</h1>
<p>${escape(intro)}</p>
${body}
<p class="meta">Version ${escape(PRIVACY_POLICY_VERSION)} · Last updated ${escape(LEGAL_LAST_UPDATED)}</p>
</article>
</main>
</body>
</html>
`
}

const index = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Little Explorers</title>
<style>
  body { margin: 0; font: 17px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; color: #2b2d42; background: #eaf7ff; }
  main { max-width: 720px; margin: 0 auto; padding: 48px 20px; }
  a { color: #1b6fd1; }
</style>
</head>
<body>
<main>
<h1>Little Explorers 🦊</h1>
<p>An app that helps children aged 3 to 8 learn English through games. No ads, no purchases, no tracking.</p>
<ul>
<li><a href="privacy.html">Privacy Policy</a></li>
<li><a href="delete-account.html">Delete your account and data</a></li>
</ul>
</main>
</body>
</html>
`

const files: Record<string, string> = {
  'docs/index.html': index,
  'docs/privacy.html': page(
    'Privacy Policy',
    'Little Explorers is designed to collect as little as possible about children.',
    privacyPolicy,
  ),
  'docs/delete-account.html': page(
    'Delete your account and data',
    'You can delete your Little Explorers account and all of your family’s data at any time.',
    deleteAccountPage,
  ),
}

if (process.argv.includes('--check')) {
  const stale = Object.entries(files).filter(
    ([path, html]) => !existsSync(path) || readFileSync(path, 'utf8') !== html,
  )
  if (stale.length) {
    console.error(
      `Páginas legales desactualizadas: ${stale.map(([p]) => p).join(', ')}. Ejecuta npm run legal:pages.`,
    )
    process.exit(1)
  }
  console.log('Páginas legales al día')
} else {
  mkdirSync('docs', { recursive: true })
  for (const [path, html] of Object.entries(files)) writeFileSync(path, html)
  console.log(`Generadas: ${Object.keys(files).join(', ')}`)
}
