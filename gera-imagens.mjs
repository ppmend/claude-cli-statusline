// Gera os SVG animados do README a partir do código do mascote. Uso: node gera-imagens.mjs
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

registerHooks({ resolve: (spec, ctx, next) => next(spec.startsWith('./') && !spec.endsWith('.ts') ? `${spec}.ts` : spec, ctx) })
const { ACTS, STAND } = await import('./mascote-da-barra/hooks/gestos.ts')
const { SEASONS, dress } = await import('./mascote-da-barra/hooks/epocas.ts')
const { FRAME_MS, cells, draw } = await import('./mascote-da-barra/hooks/mascote.ts')

const { acoes: NAMES, epocas } = JSON.parse(readFileSync(new URL('nomes.json', import.meta.url), 'utf8'))
const LOOKS = epocas.map(look => ({ ...look, season: SEASONS.find(season => season.name === look.season) }))

const W = 10 // um caractere
const H = 20
const STAGE = { w: 10 * W, h: 3 * H }
const MONO = `font-family="ui-monospace,'Cascadia Mono',Consolas,Menlo,monospace"`
const BLOCKS = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'
// traços que precisam encostar na borda do caractere: x, y, largura, altura
const LINES = { '─': [[0, 9, 10, 2]], '│': [[4, 0, 2, 20]], '┐': [[0, 9, 6, 2], [4, 9, 2, 11]], '▂': [[0, 15, 10, 5]] }

const hex = ansi => {
  const n = +ansi
  const rgb = n >= 232 ? Array(3).fill(8 + (n - 232) * 10) : [(n - 16) / 36, ((n - 16) / 6) % 6, (n - 16) % 6].map(v => (Math.floor(v) ? 55 + Math.floor(v) * 40 : 0))
  return '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('')
}
const esc = text => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`)

/** Um desenho do mascote, com a régua do Claude Code onde ele não a cobre. */
function picture(lines) {
  const rects = {}
  const rect = (color, x, y, w, h) => (rects[color] ??= []).push([x, y, w, h])
  let texts = ''
  lines.forEach((line, row) => cells(line).forEach(({ char, color, back }, col) => {
    const [x, y] = [col * W, row * H]
    const bits = BLOCKS.indexOf(char)
    if (char === ' ') { if (row === 0) rect('#555555', x, 9, W, 2) }
    else if (bits > 0) for (let i = 0; i < 4; i++) {
      const ink = bits & (1 << i) ? color : back
      if (ink) rect(hex(ink), x + (i & 1) * (W / 2), y + (i >> 1) * (H / 2), W / 2, H / 2)
    }
    else if (LINES[char]) for (const [dx, dy, w, h] of LINES[char]) rect(hex(color), x + dx, y + dy, w, h)
    else texts += `<text x="${x + W / 2}" y="${y + 15}" fill="${hex(color)}">${esc(char)}</text>`
  }))
  const paths = Object.entries(rects).map(([color, list]) => {
    const merged = []
    for (const r of list.sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
      const last = merged.at(-1)
      if (last && last[1] === r[1] && last[3] === r[3] && last[0] + last[2] === r[0]) last[2] += r[2]
      else merged.push([...r])
    }
    return `<path fill="${color}" d="${merged.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join('')}"/>`
  })
  return paths.join('') + texts
}

/** Um filme: os desenhos lado a lado numa tira que anda aos saltos atrás de uma janela. */
function film(id, drawings, x, y) {
  const unique = [...new Set(drawings)]
  const steps = drawings.flatMap((d, i) => (d === drawings[i - 1] ? [] : [`${+((i / drawings.length) * 100).toFixed(3)}%{transform:translateX(-${unique.indexOf(d) * STAGE.w}px)}`]))
  return {
    css: `@keyframes ${id}{${steps.join('')}}#${id}{animation:${id} ${((drawings.length * FRAME_MS) / 1000).toFixed(2)}s step-end infinite}`,
    svg: `<svg x="${x}" y="${y}" width="${STAGE.w}" height="${STAGE.h}" overflow="hidden"><g id="${id}">${unique.map((d, i) => `<g transform="translate(${i * STAGE.w})">${picture(d.split('\n'))}</g>`).join('')}</g></svg>`,
  }
}

const acts = Object.entries(ACTS)
const play = (name, season, rest = 10) => {
  const i = acts.findIndex(([key]) => key === name)
  const frames = [...ACTS[name], ...Array(rest).fill(STAND)]
  return (season ? dress(frames, season, i) : frames).map(pose => draw(pose, season).join('\n'))
}
const page = (w, h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>` +
  `<style>path{shape-rendering:crispEdges}text{font-size:16px;text-anchor:middle}.t{font-size:14px;text-anchor:start;white-space:pre}.n{font:11px system-ui,'Segoe UI',sans-serif;fill:#a8a8a8}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
  `<rect width="${w}" height="${h}" rx="10" fill="#0c0c0c"/><g ${MONO}>${body}</g></svg>\n`
const save = (path, content) => { writeFileSync(new URL(`imagens/${path}`, import.meta.url), content); return content.length }

for (const dir of ['', 'en', 'pt']) mkdirSync(new URL(`imagens/${dir}`, import.meta.url), { recursive: true })
let bytes = 0

// retrato de cada época
for (const { file, en, pt, season } of LOOKS) {
  const shot = film('m', ['olhadinha', 'pulinho', 'bolinha', 'plantinha', 'aceno'].flatMap(name => play(name, season)), 20, 14)
  bytes += save(`${file}.svg`, page(140, 88, `${en} / ${pt}`, shot.css, shot.svg))
}

// as 42 animações de cada época
const TILE = { w: 126, h: 96, cols: 7 }
for (const [lang, k] of [['en', 0], ['pt', 1]]) {
  for (const look of LOOKS) {
    const tiles = acts.map(([name], i) => {
      const [x, y] = [10 + (i % TILE.cols) * TILE.w, 12 + Math.floor(i / TILE.cols) * TILE.h]
      const shot = film(`a${i}`, play(name, look.season), x + 13, y)
      return { css: shot.css, svg: `${shot.svg}<text class="n" x="${x + 63}" y="${y + 77}">${i + 1} · ${esc(NAMES[name][k])}</text>` }
    })
    const rows = Math.ceil(acts.length / TILE.cols)
    bytes += save(`${lang}/${look.file}.svg`, page(20 + TILE.cols * TILE.w, 12 + rows * TILE.h, `${look[lang]}: ${acts.length}`, tiles.map(t => t.css).join(''), tiles.map(t => t.svg).join('')))
  }
}

// a abertura: a barra de verdade, com dados de exemplo, e o mascote passando pelas épocas
const tmp = mkdtempSync(join(tmpdir(), 'mascote-'))
const transcript = join(tmp, 'sessao.jsonl')
writeFileSync(transcript, '{"subtype":"compact_boundary"}\n'.repeat(3))
const payload = {
  transcript_path: transcript, session_name: 'my session', cwd: '/home/you/projects/my-app', model: { display_name: 'Opus' }, effort: { level: 'high' },
  context_window: { used_percentage: 34, context_window_size: 1000000 }, cost: { total_cost_usd: 0.42, total_duration_ms: 754000, total_lines_added: 156, total_lines_removed: 23 },
  pr: { number: 42, review_state: 'approved' },
}
const run = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['statusline.py'], { cwd: new URL('.', import.meta.url), input: JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, TEMP: tmp } })
rmSync(tmp, { recursive: true })
if (run.status !== 0) throw new Error(run.stderr)
const bar = run.stdout.trim().replace(/\d\d:\d\d/, '14:30').replace(/\d\d:\d\d(?=\x1b\[0m\x1b\[2m PT)/, '17:30').split(/\r?\n/)
const BASIC = { 2: '#8a8a8a', 31: '#d75f5f', 32: '#6cb86c', 33: '#d7af5f', 36: '#5fb7c7', 37: '#d0d0d0' }
const colored = line => {
  let col = 0
  return [...line.matchAll(/\x1b\[([\d;]+)m(.*?)\x1b\[0m/g)].map(([, code, text]) => {
    const x = 24 + col * 8.4
    col += [...text].length
    return `<tspan x="${x.toFixed(1)}" textLength="${([...text].length * 8.4).toFixed(1)}" fill="${BASIC[code] ?? hex(code.split(';')[2])}">${esc(text)}</tspan>`
  }).join('')
}
const SHOW = [['pulinho', 'cafezinho'], ['neve', 'pulinho'], ['danca'], ['bolinha', 'pulinho'], ['coracao', 'aceno', 'pulinho'], ['danca'], ['rock'], ['bolinha', 'aceno'], ['magica', 'pulinho']]
const reel = LOOKS.map(({ season }, i) => SHOW[i].flatMap(name => play(name, season, 8)))
const total = reel.flat().length
for (const lang of ['en', 'pt']) {
  const shot = film('m', reel.flat(), 756, 122)
  let start = 0
  const captions = LOOKS.map((look, i) => {
    const [from, to] = [start, (start += reel[i].length)].map(n => +((n / total) * 100).toFixed(3))
    return {
      css: `@keyframes c${i}{0%{opacity:${i ? 0 : 1}}${i ? `${from}%{opacity:1}` : ''}${to < 100 ? `${to}%{opacity:0}` : ''}}#c${i}{opacity:${i ? 0 : 1};animation:c${i} ${((total * FRAME_MS) / 1000).toFixed(2)}s step-end infinite}`,
      svg: `<text id="c${i}" class="n" x="806" y="22" style="font-size:13px;fill:#d7875f">${esc(look[lang])}</text>`,
    }
  })
  const ask = lang === 'en' ? 'fix the flaky login test' : 'conserta o teste de login que falha às vezes'
  const work = lang === 'en' ? 'Working…' : 'Trabalhando…'
  const body = ['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${22 + i * 18}" cy="18" r="5.5" fill="${c}"/>`).join('') +
    `<text class="t" x="24" y="58" fill="#d0d0d0">❯ ${ask}</text><text class="t" x="24" y="84" fill="#d7875f">✻ ${work}</text>` +
    `<path fill="#555555" d="M0 101h880v2H0z M0 131h756v2H0z M856 131h24v2h-24z"/><text class="t" x="24" y="122" fill="#d0d0d0">❯</text>` +
    `<text class="t" y="157">${colored(bar[0])}</text><text class="t" y="177">${colored(bar[1])}</text><text class="t" x="24" y="200" fill="#d7af5f">⏵⏵ auto mode on</text>` +
    captions.map(c => c.svg).join('') + shot.svg
  bytes += save(`${lang}/demo.svg`, page(880, 214, lang === 'en' ? 'The status bar with the mascot changing outfits' : 'A barra com o mascote trocando de figurino', captions.map(c => c.css).join('') + shot.css, body))
}
console.log(`${LOOKS.length * 3 + 2} imagens, ${(bytes / 1024).toFixed(0)} KB`)
