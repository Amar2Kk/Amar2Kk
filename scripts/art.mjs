// The objects on the tiles, redrawn from ammarabbas.com.
import { image, round, text } from './draw.mjs'

const MARK = ['M0 30 14 2h6l4 8-4 8-3-6-9 18z', 'M16 30 30 2h6l14 28h-8l-9-18-9 18z']
export const mark = (x, y, height, fill) =>
  `<g transform="translate(${x} ${y}) scale(${height / 28}) translate(0 -2)" fill="${fill}">${MARK.map((d) => `<path d="${d}"/>`).join('')}</g>`

/** Nemo looks over the bottom edge of a tile, paws hanging over it. */
export function nemo(center, edge, size, clip) {
  const paw = (x) => image('nemo-paw.webp', x, edge - size * 0.185, size * 0.33, size * 0.227, 'filter="url(#shadow)"')
  return (
    `<g clip-path="${clip}">${image('nemo.webp', center - size / 2, edge - size * 0.8, size, size)}</g>` +
    paw(center - size * 0.52) +
    paw(center + size * 0.19)
  )
}

const LOGOS = {
  klaviyo: 'M2 5h20l-4.2 7L22 19H2z',
  tripleWhale:
    'M2 4.5h6.4c2.1 0 3.6 1.5 3.6 3.8 0-2.3 1.5-3.8 3.6-3.8H22c0 5.2-3.4 8.8-8 8.8h-4c-4.6 0-8-3.6-8-8.8zM14.7 13c-3.1.5-5.2 3-5.2 7h5.2z',
  googleAnalytics: 'M22.84 2.9982v17.9987c.0086 1.6473-1.3197 2.9897-2.967 2.9984a2.9808 2.9808 0 01-.3677-.0208c-1.528-.226-2.6477-1.5558-2.6105-3.1V3.1204c-.0369-1.5458 1.0856-2.8762 2.6157-3.1 1.6361-.1915 3.1178.9796 3.3093 2.6158.014.1201.0208.241.0202.3619zM4.1326 18.0548c-1.6417 0-2.9726 1.331-2.9726 2.9726C1.16 22.6691 2.4909 24 4.1326 24s2.9726-1.3309 2.9726-2.9726-1.331-2.9726-2.9726-2.9726zm7.8728-9.0098c-.0171 0-.0342 0-.0513.0003-1.6495.0904-2.9293 1.474-2.891 3.1256v7.9846c0 2.167.9535 3.4825 2.3505 3.763 1.6118.3266 3.1832-.7152 3.5098-2.327.04-.1974.06-.3983.0593-.5998v-8.9585c.003-1.6474-1.33-2.9852-2.9773-2.9882z',
}

function receipt(x, y, em, angle, logo, ink, from, to) {
  const w = 10.9 * em
  const h = 15.9 * em
  const n = (value) => round(value * em)
  let edge = `M0 ${n(0.9)}Q0 0 ${n(0.9)} 0H${n(10)}Q${n(10.9)} 0 ${n(10.9)} ${n(0.9)}V${n(15.35)}`
  for (let i = 10; i > 0; i--) edge += `L${round(((i - 0.5) * w) / 10)} ${round(h)}L${round(((i - 1) * w) / 10)} ${n(15.35)}`
  let bars = ''
  for (let at = 1.4; at < 9.4; at += 1.21) {
    for (const [offset, width] of [[0, 0.14], [0.34, 0.35], [0.86, 0.1]]) {
      bars += `M${n(at + offset)} ${n(12.8)}h${n(width)}v${n(1.5)}h${-n(width)}z`
    }
  }
  const line = (top, width, fill) =>
    `<rect x="${n(1.25)}" y="${n(top)}" width="${n(width)}" height="${n(0.54)}" rx="${n(0.27)}" fill="${fill}"/>`
  return (
    `<g transform="translate(${round(x)} ${round(y)}) rotate(${angle} ${round(w / 2)} ${round(h / 2)})" filter="url(#shadow)">` +
    `<defs><linearGradient id="${logo}" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient><clipPath id="${logo}-edge"><path d="${edge}Z"/></clipPath></defs>` +
    `<path d="${edge}Z" fill="#fbf9f7"/><rect width="${round(w)}" height="${n(5.7)}" fill="url(#${logo})" clip-path="url(#${logo}-edge)"/>` +
    `<path transform="translate(${n(3.6)} ${n(1)}) scale(${((3.7 * em) / 24).toFixed(3)})" d="${LOGOS[logo]}" fill="${ink}"/>` +
    line(7.15, 8.4, '#c4bec1') + line(8.55, 8.4, '#dedade') + line(9.95, 5.3, '#dedade') +
    `<path d="M0 ${n(11.9)}H${round(w)}" stroke="#d3cdd0" stroke-width="${n(0.16)}" stroke-dasharray="${n(0.5)} ${n(0.4)}"/><path d="${bars}" fill="#635e64"/></g>`
  )
}

export const receipts = (x, y, em) =>
  receipt(x + 2.15 * em, y + 2.6 * em, em, -19, 'klaviyo', '#232426', '#fff', '#eeeaf4') +
  receipt(x + 16.95 * em, y + 2.6 * em, em, 19, 'googleAnalytics', '#e37400', '#fffef5', '#ffebb4') +
  receipt(x + 9.55 * em, y + 1.55 * em, em, 0, 'tripleWhale', '#0b3a57', '#cafffa', '#65e6ec') +
  `<circle cx="${round(x + 19.6 * em)}" cy="${round(y + 15.2 * em)}" r="${round(2.6 * em)}" fill="#27b877" filter="url(#shadow)"/>` +
  `<path d="M${round(x + 18.4 * em)} ${round(y + 15.3 * em)}l${round(0.85 * em)} ${round(0.85 * em)}l${round(1.65 * em)} ${round(-1.75 * em)}" stroke="#fff" stroke-width="${round(0.55 * em)}" stroke-linecap="round" stroke-linejoin="round"/>`

export const salla = (x, y, size) =>
  `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.28}" fill="#95fae5" filter="url(#shadow)"/>` +
  image('icons/salla.svg', x + size * 0.12, y + size * 0.342, size * 0.76, size * 0.316)

/** A paper timesheet with the payslip it turns into. The bars aren't real hours. */
export function payslip(x, y, scale) {
  const days = [['Mon', 62], ['Tue', 42], ['Wed', 57], ['Thu', 51]]
  const label = (left, top, string, size, fill) => text(left, top, string, { size, weight: 600, fill })
  return (
    `<g transform="translate(${x} ${y}) scale(${scale})"><g transform="rotate(-7 60 80)" filter="url(#shadow)"><rect width="122" height="170" rx="11" fill="#fff"/>` +
    label(14, 27, 'Timesheet', 13, '#28264a') +
    days.map(([day, hours], i) => label(14, 54 + i * 24, day, 9.5, '#6a6889') + `<rect x="42" y="${47 + i * 24}" width="${hours}" height="7" rx="3.5" fill="#8b87f0"/>`).join('') +
    `</g><g transform="translate(94 26) rotate(8 50 60)" filter="url(#shadow)"><rect width="100" height="128" rx="11" fill="#5b57d6"/>` +
    label(13, 26, 'Payslip', 13, '#fff') +
    '<g fill="#fff" fill-opacity=".42"><rect x="13" y="40" width="72" height="6" rx="3"/><rect x="13" y="54" width="72" height="6" rx="3"/><rect x="13" y="68" width="46" height="6" rx="3"/></g><path d="M0 88h100" stroke="#fff" stroke-opacity=".4" stroke-dasharray="4 4"/>' +
    label(13, 112, 'Paid', 13, '#fff') +
    '<circle cx="78" cy="108" r="9.500" fill="#9ff3cf"/><path d="m74 108 3 3 5.500-6" stroke="#1d5b47" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></g>'
  )
}

/** The last twelve months of tokens as pixels, on a square-root scale. */
export function tokenBlocks(x, base, width, months, names, t) {
  const latest = Object.keys(months).sort().at(-1)
  const busiest = Math.max(...Object.values(months).map((m) => m.claude + m.codex))
  const recent = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(`${latest}-01T00:00:00Z`)
    date.setUTCMonth(date.getUTCMonth() - 11 + i)
    const month = months[date.toISOString().slice(0, 7)] ?? { claude: 0, codex: 0 }
    const total = month.claude + month.codex
    const count = total ? Math.max(1, Math.round(100 * Math.sqrt(total / busiest))) : 0
    const codex = month.codex ? Math.max(1, Math.round((count * month.codex) / total)) : 0
    return { date, count, claude: count - codex, across: Math.max(1, Math.ceil(Math.sqrt(count))) }
  })
  const space = (m) => Math.max(m.across, 2.6) // leaves room for the month's name
  const gap = width * 0.014
  const unit = (width - gap * 11) / recent.reduce((sum, m) => sum + space(m), 0)
  const size = round(unit * 0.8)
  let left = x
  return recent
    .map((m) => {
      const start = left + ((space(m) - m.across) * unit) / 2
      const pixels = (from, to) => {
        let d = ''
        for (let i = from; i < to; i++) {
          d += `M${round(start + ((i % m.across) + 0.1) * unit)} ${round(base - (Math.floor(i / m.across) + 0.9) * unit)}h${size}v${size}h${-size}z`
        }
        return d
      }
      const center = left + (space(m) * unit) / 2
      left += space(m) * unit + gap
      const name = m.date.toLocaleDateString('en-US', { month: names, timeZone: 'UTC' })
      return (
        `<path d="${pixels(0, m.claude)}" fill="#d97757"/><path d="${pixels(m.claude, m.count)}" fill="#6d7dff"/>` +
        text(center, base + 17, name, { size: 11, tracking: 0, fill: t.ink, opacity: 0.72, anchor: 'middle' })
      )
    })
    .join('')
}

export const critter = (x, y, width) =>
  `<svg x="${x}" y="${y}" width="${width}" height="${width * 0.625}" viewBox="0 5 24 15"><path fill="#D97757" fill-rule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z"/></svg>`

export const cloud = (x, y, width) =>
  `<svg x="${round(x)}" y="${y}" width="${width}" height="${width}" viewBox="2.6 2.9 18.8 18.4"><defs><linearGradient id="cloud" x2="0" y2="1"><stop stop-color="#B1A7FF"/><stop offset=".5" stop-color="#7A9DFF"/><stop offset="1" stop-color="#3941FF"/></linearGradient></defs><path fill="url(#cloud)" d="M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z"/></svg>`
