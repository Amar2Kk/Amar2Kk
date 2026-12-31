// Draws every tile (light and dark) and writes README.md. Run: npm run build
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { cloud, critter, mark, nemo, payslip, receipts, salla, tokenBlocks } from './art.mjs'
import { GUTTER, image, stat, text, textWidth, theme, tile } from './draw.mjs'

const LOGIN = 'Amar2Kk'
const SITE = 'https://www.ammarabbas.com'
const RAW = `https://raw.githubusercontent.com/${LOGIN}/${LOGIN}/main/tiles`
const root = new URL('../', import.meta.url)

// ---- Data

const { months } = JSON.parse(readFileSync(new URL('data/ai-tokens.json', root), 'utf8'))
const short = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : `${Math.round(n / 1e6)}M`)
const sum = (tool) => Object.values(months).reduce((total, m) => total + m[tool], 0)
const about = Object.values(months).some((m) => m.estimated) ? '~' : ''
const claude = about + short(sum('claude'))
const codex = short(sum('codex'))
const tokens = about + short(sum('claude') + sum('codex'))

// ---- Tiles. Each draws at a width; "phone" versions are 360 wide and scale to
// fill the screen. "mid" versions keep rows full when GitHub shows two columns.

const PHONE = 360
const phone = (options) => ({ ...options, width: PHONE, shown: 640 })
const X = GUTTER + 20

// `beside` lists the sizes at which the tile sits right next to the photo.
const small = (label, hue, beside, draw) => (t, size) => {
  const width = size === 'phone' ? PHONE : 282
  const options = { width, height: 188, fill: t.tile(hue), label, flush: beside.includes(size) ? 'left' : undefined }
  return tile(size === 'phone' ? phone(options) : options, t, (clip) => draw(t, width, clip))
}

function profile(t, size) {
  // Dark in both themes, like the photo.
  const d = theme(true)
  const isPhone = size === 'phone'
  const [w, h] = isPhone ? [PHONE, 500] : [282, 564]
  const photo = isPhone ? 360 : 340
  const bio = isPhone
    ? ['I build fast e-commerce storefronts and', 'the systems behind them, from database', 'to deployment.']
    : ['I build fast e-commerce', 'storefronts and the systems', 'behind them, from database', 'to deployment.']
  const status = isPhone ? ['Open to remote roles and relocation'] : ['Open to remote roles', 'and relocation']
  const top = isPhone ? 326 : 342
  const dot = top + 72 + bio.length * 22 + (isPhone ? 0 : 4)
  const options = { width: w, height: h, fill: '#0c1110', label: 'Ammar Abbas, Full-Stack Engineer', flush: isPhone ? undefined : 'right' }
  return tile(isPhone ? phone(options) : options, d, (clip) =>
    `<defs><linearGradient id="fade" x2="0" y2="1"><stop offset=".25" stop-color="#0c1110" stop-opacity="0"/><stop offset=".93" stop-color="#0c1110"/></linearGradient></defs>` +
    `<g clip-path="${clip}"><rect width="${w}" height="${h}" fill="#0c1110"/>${image('me.webp', (w - photo) / 2, GUTTER, photo, photo)}<rect y="98" width="${w}" height="${photo - 88}" fill="url(#fade)"/></g>` +
    mark(w - X - 32, X, 18, '#fff') +
    text(X - 1, top, 'Ammar Abbas', { size: isPhone ? 40 : 35, weight: 700, tracking: -0.045, fill: '#fff' }) +
    text(X, top + 26, 'Full-Stack Engineer', { size: 16, weight: 600, fill: d.brand }) +
    bio.map((line, i) => text(X, top + 60 + i * 22, line, { size: 15.5, fill: '#fff', opacity: 0.82 })).join('') +
    `<circle cx="${X + 5}" cy="${dot}" r="8" fill="${d.success}" fill-opacity=".25"/><circle cx="${X + 5}" cy="${dot}" r="4.5" fill="${d.success}"/>` +
    status.map((line, i) => text(X + 20, dot + 5 + i * 19, line, { size: 14, weight: 500, fill: '#fff' })).join(''),
  )
}

const storefront = small('Storefront rebuild: first paint on mobile in 1.8 seconds, down from 4.0', 265, [''], (t, w, clip) =>
  stat(X, 40, 'Storefront rebuild', '1.8s', ['first paint on mobile,', 'down from 4.0s'], t, 50) +
  `<g clip-path="${clip}">${image('bottles.webp', w - 122, 102, 132, 86, `transform="rotate(7 ${w - 56} 145)" filter="url(#shadow)"`)}</g>`,
)

const party = small('Party Animals Hub: more than 30 thousand monthly visitors', 250, ['mid'], (t, w, clip) =>
  stat(X, 40, 'Party Animals Hub', '30k+', 'monthly visitors', t, 50) + nemo(w - 75, 188 - GUTTER, 104, clip),
)

const automation = small('Store automation: each order synced to three tools by n8n', 290, [''], (t, w, clip) =>
  stat(X, 40, 'Store automation', '1→3 tools', 'each order, synced by n8n', t, 40) +
  `<g clip-path="${clip}">${receipts(w - 136, 106, 4.2)}</g>`,
)

const migration = small('Salla migration: from Vue to Salla, led end to end', 233, [], (t, w) =>
  stat(X, 40, 'Salla migration', 'Vue→Salla', 'led end to end', t, 38) +
  ['vuedotjs', 'nuxt', 'trpc'].map((name, i) => image(`icons/${name}.svg`, X + i * 26, 142, 18, 18)).join('') +
  salla(w - 68, 122, 40),
)

function agency(t, size) {
  const label = 'Agency dashboard: one timesheet for payroll and project costs'
  const wide = !size
  const isPhone = size === 'phone'
  const options = { width: wide ? 564 : 282, height: 188, fill: t.tile(278), label, flush: wide ? 'left' : undefined }
  const w = isPhone ? PHONE : options.width
  return tile(isPhone ? phone(options) : options, t, (clip) =>
    stat(X, wide ? 46 : 40, 'Agency dashboard', 'Hours→Pay', wide ? 'one timesheet for payroll and project costs' : ['one timesheet for payroll', 'and project costs'], t, wide ? 52 : 38) +
    `<g clip-path="${clip}">${wide ? payslip(336, 26, 1) : isPhone ? payslip(w - 126, 92, 0.58) : payslip(w - 94, 106, 0.5)}</g>`,
  )
}

const ICONS = {
  Portfolio: ['#3b6fe0', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>'],
  LinkedIn: ['#0a66c2', '<path stroke="none" fill="#fff" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57z"/>'],
  Email: ['#6b52d6', '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.500 6 8.500-6"/>'],
}
const link = (name, sub) => (t, size) => {
  const [colour, icon] = ICONS[name]
  const options = { width: size === 'mid' ? 564 : 282, height: 88, fill: t.neutral, label: name, radius: 22 }
  return tile(size === 'phone' ? phone(options) : options, t, () =>
    `<rect x="22" y="22" width="44" height="44" rx="12" fill="${colour}"/><g transform="translate(31.700 31.700) scale(1.025)" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icon}</g>` +
    text(79, 41, name, { size: 16, weight: 600, tracking: -0.02, fill: t.ink }) +
    text(79, 59, sub, { size: 13, fill: t.ink, opacity: 0.68 }),
  )
}

function tokensTile(t, size) {
  const isPhone = size === 'phone'
  const label = `AI tokens: ${tokens} in total, ${claude} with Claude Code and ${codex} with Codex`
  const joke = 'Mostly “You’re absolutely right!”'
  const tools = (x, y, creature, orb, big) => {
    const bold = { size: big, weight: 700, tracking: -0.045, fill: t.ink }
    const pair = (at, value, name) =>
      text(at, y + creature * 0.3, value, bold) + text(at, y + creature * 0.3 + 18, name, { size: 13, fill: t.ink })
    const first = x + creature + 11
    const second = first + Math.max(textWidth(claude, bold), 76) + 22
    return critter(x, y, creature) + pair(first, claude, 'Claude Code') + cloud(second, y - 2, orb) + pair(second + orb + 10, codex, 'Codex')
  }
  if (isPhone) {
    return tile(phone({ height: 310, fill: t.tile(270), label }), t, () =>
      stat(X, 40, 'AI tokens', tokens, joke, t, 50) + tools(X, 142, 62, 40, 21) + tokenBlocks(X, 270, PHONE - 2 * X, months, 'narrow', t),
    )
  }
  return tile({ width: 846, height: 250, fill: t.tile(270), label }, t, () =>
    stat(X, 50, 'AI tokens', tokens, joke, t, 64) + tools(292, 34, 96, 62, 26) + tokenBlocks(292, 208, 526, months, 'short', t),
  )
}

const STACK = {
  Language: ['typescript'],
  Frontend: ['react', 'nextdotjs', 'tailwindcss'],
  Backend: ['nodedotjs', 'express'],
  CMS: ['payloadcms'],
  Automation: ['n8n'],
  Data: ['postgresql', 'mysql', 'prisma', 'drizzle'],
  DevOps: ['docker', 'githubactions', 'linux.webp', 'cloudflare'],
  'AI tools': ['claudecode', 'codex', 'ollama', 'huggingface'],
}
function stackTile(t, size) {
  const isPhone = size === 'phone'
  const rows = isPhone
    ? [['Language', 'Frontend'], ['Backend', 'CMS', 'Automation'], ['Data'], ['DevOps'], ['AI tools']]
    : [['Language', 'Frontend', 'Backend', 'CMS', 'Automation'], ['Data', 'DevOps', 'AI tools']]
  const w = isPhone ? PHONE : 846
  const s = 46
  const gap = 9
  const widthOf = (name) => Math.max(STACK[name].length * (s + gap) - gap, 62)
  const label =
    'Tech stack: TypeScript, React, Next.js, Tailwind CSS, Node.js, Express, Payload CMS, n8n, PostgreSQL, MySQL, Prisma, Drizzle, Docker, GitHub Actions, Linux, Cloudflare, Claude Code, Codex, Ollama, Hugging Face'
  const options = { width: w, height: rows.length * 92 + 32, fill: t.tile(296), label }
  return tile(isPhone ? phone(options) : options, t, () =>
    rows
      .map((row, r) => {
        const y = GUTTER + 30 + r * 92
        const inner = w - 2 * GUTTER
        const space = (inner - row.reduce((total, name) => total + widthOf(name), 0)) / (row.length + 1)
        let left = GUTTER + space
        return row
          .map((name) => {
            const center = left + widthOf(name) / 2
            left += widthOf(name) + space
            const first = center - (STACK[name].length * (s + gap) - gap) / 2
            return (
              text(center, y, name, { size: 12.5, weight: 500, tracking: 0, fill: t.label(296), anchor: 'middle' }) +
              STACK[name]
                .map((icon, i) => {
                  const x = first + i * (s + gap)
                  return (
                    `<rect x="${x.toFixed(1)}" y="${y + 12}" width="${s}" height="${s}" rx="12.5" fill="#fff" stroke="#000" stroke-opacity=".07"/>` +
                    image(`icons/${icon.includes('.') ? icon : `${icon}.svg`}`, x + s * 0.2, y + 12 + s * 0.2, s * 0.6, s * 0.6)
                  )
                })
                .join('')
            )
          })
          .join('')
      })
      .join(''),
  )
}

// ---- README. Order matters: on desktop the photo floats left, and the rows
// beside and below it add up to exactly 846px, GitHub's README width. GitHub adds
// 20px after a floated image; that is the gap, so the tiles touching it are flush.

const project = (slug) => `${SITE}/projects/${slug}`
const tiles = [
  { name: 'profile', draw: profile, href: SITE, float: true, alt: 'Ammar Abbas, Full-Stack Engineer. I build fast e-commerce storefronts and the systems behind them, from database to deployment. Open to remote roles and relocation.' },
  { name: 'storefront', draw: storefront, href: project('sehatech-storefront-rebuild'), alt: 'Sehatech storefront rebuild: first paint on mobile in 1.8s, down from 4.0s' },
  { name: 'party-animals-hub', draw: party, href: project('party-animals-hub'), mid: true, alt: 'Party Animals Hub: 30k+ monthly visitors' },
  { name: 'automation', draw: automation, href: project('sehatech-automation'), alt: 'Store automation: each order synced to 3 tools by n8n' },
  { name: 'salla-migration', draw: migration, href: project('salla-migration'), alt: 'Salla migration: from Vue to Salla, led end to end' },
  { name: 'agency-dashboard', draw: agency, href: project('agency-management-tool'), mid: true, alt: 'Agency dashboard: one timesheet for payroll and project costs' },
  { name: 'portfolio', draw: link('Portfolio', 'ammarabbas.com'), href: SITE, alt: 'Portfolio: ammarabbas.com' },
  { name: 'linkedin', draw: link('LinkedIn', 'in/ammar2k'), href: 'https://www.linkedin.com/in/ammar2k', alt: 'LinkedIn: in/ammar2k' },
  { name: 'email', draw: link('Email', 'hello@ammarabbas.com'), href: 'mailto:hello@ammarabbas.com', mid: true, alt: 'Email: hello@ammarabbas.com' },
  { name: 'ai-tokens', draw: tokensTile, href: SITE, alt: `AI tokens: ${tokens} in total, ${claude} with Claude Code and ${codex} with Codex` },
  { name: 'stack', draw: stackTile, href: SITE, alt: 'Tech stack: TypeScript, React, Next.js, Tailwind CSS, Node.js, Express, Payload CMS, n8n, PostgreSQL, MySQL, Prisma, Drizzle, Docker, GitHub Actions, Linux, Cloudflare, Claude Code, Codex, Ollama, Hugging Face' },
]
const SCREENS = { phone: '(max-width: 1011px)', mid: '(max-width: 1279px)' }
const DARK = '(prefers-color-scheme: dark)'

const out = new URL('tiles/', root)
rmSync(out, { recursive: true, force: true })
mkdirSync(out)

const html = tiles.map(({ name, draw, href, alt, float, mid }) => {
  const sizes = ['phone', ...(mid ? ['mid'] : []), '']
  const sources = sizes.flatMap((size) => {
    const file = size ? `${name}-${size}` : name
    writeFileSync(new URL(`${file}-light.svg`, out), draw(theme(false), size))
    writeFileSync(new URL(`${file}-dark.svg`, out), draw(theme(true), size))
    const source = (media, mode) => `<source media="${media}" srcset="${RAW}/${file}-${mode}.svg">`
    return size ? [source(`${SCREENS[size]} and ${DARK}`, 'dark'), source(SCREENS[size], 'light')] : [source(DARK, 'dark')]
  })
  return `<a href="${href}"><picture>${sources.join('')}<img src="${RAW}/${name}-light.svg" alt="${alt}" align="${float ? 'left' : 'top'}"></picture></a>`
})

// One line on purpose: a space between two tiles would push the last one down.
writeFileSync(
  new URL('README.md', root),
  `<!-- Made by scripts/build.mjs. Edit that file, then run: npm run build -->\n<p>${html.join('')}</p>\n`,
)
console.log(`Drew ${tiles.length} tiles. AI tokens: ${tokens}.`)
