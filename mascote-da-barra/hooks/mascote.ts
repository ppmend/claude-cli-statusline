// Desenho do mascote. Só cálculo: nada aqui fala com o Claude Code. Os movimentos estão em gestos.ts.
// Cada caractere vale 2x2 pixels (blocos de quadrante): nas 2 linhas da barra cabem 4 pixels de altura.
// Nas épocas do ano ele usa mais 2, por cima da régua que fica entre a caixa de texto e a barra.
import type { Beneath } from 'claude-code'

import { inkAt } from './epocas'
import type { Season } from './epocas'
import { IDLE, working } from './gestos'
import type { Pose } from './gestos'

export const FRAME_MS = 120 // o Claude Code redesenha no máximo 10 vezes por segundo
export const COLS = 10
export const ROWS = 2 // a altura da barra: o mascote não pode criar linha nova
const LEFT = 4 // margem em pixels, para sobrar lugar para os efeitos
const BLOCKS = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█' // bits: 1 e 2 em cima, 4 e 8 embaixo
const ORANGE = '173'

// linha do corpo e colunas onde ficam os olhos
const EYES: Record<NonNullable<Pose['eyes']>, readonly [row: number, ...cols: number[]]> = {
  open: [1, 4, 7],
  left: [1, 3, 6],
  right: [1, 5, 8],
  turnLeft: [1, 2, 5],
  turnRight: [1, 6, 9],
  down: [2, 4, 7],
  wink: [1, 4],
  shut: [1],
}
const TOP = { stand: 0, air: 0, low: 1, half: 2, gone: ROWS * 2 }

// cada quadro é desenhado uma vez só e guardado: a barra fica ligada o dia inteiro
const films = new Map<string, { poses: readonly Pose[]; frames: string[] }>()

/** O desenho de um quadro, já com a roupa da época. */
export function frameAt(tick: number, isWorking: boolean, season?: Season): string {
  const key = `${isWorking} ${season?.name}`
  const film = films.get(key) ?? { poses: isWorking ? working(season) : IDLE, frames: [] }
  films.set(key, film)
  const i = tick % film.poses.length
  return (film.frames[i] ??= draw(film.poses[i]!, season).join('\n'))
}

/** As linhas do mascote, com cor: a da régua e as 2 da barra. */
export function draw({ y, x = 0, arms, eyes = 'open', lift = [], tint, fx = [] }: Pose, season?: Season): string[] {
  const height = ROWS * 2
  const body = tint ?? season?.tint ?? ORANGE
  const grid = Array.from({ length: height + 2 }, () => Array<string>(COLS * 2).fill(''))
  const dot = (px: number, py: number, color: string) => {
    const col = px + LEFT + x
    if (col >= 0 && col < COLS * 2 && py < height) grid[py + 2]![col] = color // o resto está fora do palco
  }
  const top = TOP[y ?? 'stand']
  const [eyeRow, ...eyeCols] = EYES[eyes]

  // corpo: 8 x 3 pixels, e 2 linhas de figurino acima dele
  for (let px = 0; px < 12; px++) {
    for (let row = -2; row < 3; row++) {
      const isBody = row >= 0 && px >= 2 && px <= 9
      const ink = isBody && row === eyeRow && eyeCols.includes(px) ? season?.eyes : inkAt(season, px, row) ?? body
      if (ink && (isBody || (row < 0 && y !== 'gone' && ink !== body))) dot(px, top + row, ink)
    }
  }
  const armsRow = y === 'half' || y === 'gone' ? height : 2
  for (const [side, inner, outer] of [['left', 1, 0], ['right', 10, 11]] as const) {
    const isUp = arms === 'up' || arms === side
    dot(inner, isUp ? top + 1 : armsRow, body)
    dot(outer, isUp ? top : armsRow, body)
  }
  if (y === undefined) {
    ;[2, 4, 7, 9].forEach((px, i) => {
      if (!lift.includes(i)) dot(px, 3, inkAt(season, px, 3) ?? body)
    })
  }
  const effects = [...fx, ...(season?.sky ?? [])]

  return Array.from({ length: ROWS + 1 }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => {
      const quad = [0, 1, 2, 3].map(i => grid[row * 2 + (i >> 1)]![col * 2 + (i & 1)]!)
      const inks = quad.filter(Boolean)
      const effect = effects.find(([c, r]) => c === col && r === row - 1)
      if (!inks.length) return effect ? `\x1b[38;5;${effect[3]}m${effect[2]}\x1b[0m` : ' '

      // cabem 2 cores por caractere (letra e fundo), e só se ele estiver cheio; senão vale a mais comum
      const count = (ink: string) => inks.filter(other => other === ink).length
      const main = inks.reduce((best, ink) => (count(ink) > count(best) ? ink : best))
      const back = inks.length === 4 ? inks.find(ink => ink !== main) : undefined
      const bits = quad.reduce((sum, ink, i) => sum + (ink && (!back || ink === main) ? 1 << i : 0), 0)
      return `\x1b[38;5;${main}${back ? `;48;5;${back}` : ''}m${BLOCKS[bits]}\x1b[0m`
    }).join(''),
  )
}

const width = (line: string): number => {
  const plain = line.replace(/\x1b\[[0-9;]*m/g, '')
  return [...plain].length + (plain.match(/\p{Emoji_Presentation}/gu)?.length ?? 0)
}

/** Encosta o mascote à direita das 2 primeiras linhas. Sem espaço, devolve o texto como veio. */
export function beside(text: string, columns: number, maxRows: number, art: string): string {
  const lines = text.replace(/\n+$/, '').split('\n')
  const left = columns - COLS
  // barra com menos de 2 linhas ficaria mais alta por causa dele
  if (maxRows < ROWS || lines.length < ROWS || lines.slice(0, ROWS).some(line => width(line) >= left)) return text

  const rows = art.split('\n')
  return lines
    .map((line, i) => (i < ROWS ? `${line}${' '.repeat(left - width(line))}${rows[i + 1]}` : line))
    .join('\n')
}

/** Os caracteres de uma linha desenhada, com a cor da letra e a do fundo. */
export const cells = (line: string): { char: string; color?: string; back?: string }[] =>
  [...line.matchAll(/\x1b\[38;5;(\d+)(?:;48;5;(\d+))?m(.)\x1b\[0m| /g)].map(([, color, back, char = ' ']) => ({ char, color, back }))

/** A linha logo acima da barra, onde vai o gorro; nada se a barra não está à vista ou se há texto nessa linha. */
export const hatRow = (beneath: readonly Beneath[], columns: number, barRows: number): number | undefined => {
  const wide = beneath.filter(({ x, columns: width }) => x <= 0 && x + width >= columns)
  const rule = Math.max(...wide.filter(({ kind, rows }) => kind === 'conversation' && rows === 1).map(({ y }) => y))
  // abaixo da régua podem vir avisos, depois a barra e a lista de agentes: a barra é o primeiro bloco com a altura dela
  const bar = Math.min(...wide.filter(({ kind, y, rows }) => kind === 'interface' && y > rule && rows === barRows).map(({ y }) => y))
  if (!Number.isFinite(rule) || !Number.isFinite(bar)) return undefined

  const row = bar - 1
  return beneath.some(({ kind, y, rows }) => kind === 'interface' && y <= row && row < y + rows) ? undefined : row
}
