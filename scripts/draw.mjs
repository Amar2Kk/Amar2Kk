// Drawing helpers. Text becomes outlines, so a tile looks the same in every
// browser and in the GitHub app (images can't load web fonts there).
import { readFileSync } from 'node:fs'
import { formatHex } from 'culori'
import opentype from 'opentype.js'

const asset = (path) => new URL(`../assets/${path}`, import.meta.url)
const fonts = Object.fromEntries(
  [400, 500, 600, 700].map((weight) => {
    const file = readFileSync(asset(`fonts/${weight}.ttf`))
    return [weight, opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length))]
  }),
)

/** Space around each tile inside its own image, so neighbours sit 20px apart. */
export const GUTTER = 10
export const round = (n) => +n.toFixed(1)
const oklch = (l, c, h) => formatHex({ mode: 'oklch', l, c, h })

export function theme(dark) {
  return {
    dark,
    ink: dark ? '#fafafa' : '#0a0a0a',
    glow: dark ? '#0a0a0a' : '#ffffff',
    brand: dark ? oklch(0.76, 0.12, 258) : oklch(0.56, 0.19, 258),
    success: dark ? oklch(0.78, 0.19, 150) : oklch(0.72, 0.19, 150),
    neutral: dark ? '#1b2029' : '#f1f3f7',
    tile: (hue) => (dark ? oklch(0.245, 0.044, hue) : oklch(0.95, 0.036, hue)),
    label: (hue) => (dark ? oklch(0.82, 0.095, hue) : oklch(0.46, 0.12, hue)),
  }
}

/** Places each glyph; calls `draw` with its x, and returns the total width. */
function layout(string, { size, weight, tracking }, draw) {
  const font = fonts[weight]
  const scale = size / font.unitsPerEm
  const glyphs = font.stringToGlyphs(string)
  let x = 0
  glyphs.forEach((glyph, i) => {
    draw?.(glyph, x)
    x += glyph.advanceWidth * scale
    if (glyphs[i + 1]) x += font.getKerningValue(glyph, glyphs[i + 1]) * scale + tracking * size
  })
  return x
}

const defaults = { size: 15, weight: 400, tracking: -0.015, fill: '#000', opacity: 1, anchor: 'start' }

export const textWidth = (string, options) => layout(string, { ...defaults, ...options })

export function text(x, y, string, options) {
  const o = { ...defaults, ...options }
  // Inter's Latin file has no arrow, so draw one between the two halves.
  if (string.includes('→')) {
    const [before, after] = string.split('→').map((part) => part.trim())
    const { size } = o
    const start = x + textWidth(before, o) + size * 0.16
    const length = size * 0.62
    const head = round(size * 0.15)
    return (
      text(x, y, before, o) +
      `<path d="M${round(start)} ${round(y - size * 0.33)}h${round(length)}m${-head} ${-head}l${head} ${head}l${-head} ${head}" stroke="${o.fill}" stroke-opacity=".5" stroke-width="${round(size * 0.048)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      text(start + length + size * 0.16, y, after, o)
    )
  }
  const left = o.anchor === 'middle' ? x - textWidth(string, o) / 2 : x
  let d = ''
  layout(string, o, (glyph, at) => {
    d += glyph.getPath(left + at, y, o.size).toPathData(2)
  })
  return `<path d="${d}" fill="${o.fill}"${o.opacity < 1 ? ` fill-opacity="${o.opacity}"` : ''}/>`
}

/** The site's "bold stat": small title, one huge headline, a muted line (or two). */
export function stat(x, y, title, headline, sub, t, size) {
  const lines = [sub].flat()
  const base = y + size * 1.02
  return (
    text(x, y, title, { size: 14.5, weight: 600, tracking: -0.02, fill: t.ink }) +
    text(x - size * 0.03, y + size * 0.98, headline, { size, weight: 700, tracking: -0.06, fill: t.ink }) +
    lines.map((line, i) => text(x, base + 24 + i * 17, line, { size: 13, fill: t.ink, opacity: 0.73 })).join('')
  )
}

const types = { svg: 'image/svg+xml', webp: 'image/webp' }
export function image(path, x, y, width, height, extra = '') {
  const data = readFileSync(asset(path)).toString('base64')
  return `<image href="data:${types[path.split('.').at(-1)]};base64,${data}" x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" ${extra}/>`
}

/**
 * A rounded tile. `draw` gets the id of a clip path in the tile's shape.
 * `shown` is the size the image asks for; phones shrink it to fit.
 * `flush` drops the gutter on one side, for the tiles that touch the floated photo.
 */
export function tile({ width: w, height: h, fill, label, radius = 26, flush, shown = w }, t, draw) {
  const cut = flush ? GUTTER : 0
  const box = `x="${GUTTER}" y="${GUTTER}" width="${w - 2 * GUTTER}" height="${h - 2 * GUTTER}" rx="${radius}"`
  const edge = `x="${GUTTER + 0.5}" y="${GUTTER + 0.5}" width="${w - 2 * GUTTER - 1}" height="${h - 2 * GUTTER - 1}" rx="${radius - 0.5}"`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${shown - cut}" height="${round((h * shown) / w)}" viewBox="${flush === 'left' ? cut : 0} 0 ${w - cut} ${h}" fill="none" role="img" aria-label="${label}">` +
    `<defs><radialGradient id="glow" cx=".12" cy="0" r="1"><stop stop-color="${t.glow}" stop-opacity=".34"/><stop offset=".85" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="tile"><rect ${box}/></clipPath>` +
    `<filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#10142b" flood-opacity="${t.dark ? 0.5 : 0.22}"/></filter></defs>` +
    `<rect ${box} fill="${fill}"/><rect ${box} fill="url(#glow)"/><rect ${edge} stroke="${t.ink}" stroke-opacity=".07"/>` +
    `${draw('url(#tile)')}</svg>\n`
  )
}
