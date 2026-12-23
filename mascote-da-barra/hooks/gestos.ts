// A coreografia: o que o mascote faz, quadro a quadro. Quem desenha é o mascote.ts.
// Cada quadro dura FRAME_MS. O palco tem 10 colunas por 2 linhas; parado, ele ocupa da coluna 2 à 7.
import { dress } from './epocas'
import type { Season } from './epocas'

// efeitos em tom pastel: a barra fica na tela o dia todo
const GOLD = '179'
const PINK = '174'
const BLUE = '110'
const GREEN = '108'
const WHITE = '252'
const SOFT = '245'

export type Effect = readonly [col: number, row: number, char: string, color: string]

export type Pose = {
  // agachado, no ar (sem pernas), só a cabeça para fora ou escondido
  y?: 'low' | 'air' | 'half' | 'gone'
  x?: number // pixels para o lado; de -4 a 4 ele aparece inteiro
  arms?: 'up' | 'left' | 'right'
  eyes?: 'open' | 'shut' | 'left' | 'right' | 'down' | 'wink' | 'turnLeft' | 'turnRight'
  lift?: readonly number[] // quais pernas estão no ar, de 0 a 3
  tint?: string // cor do corpo
  fx?: readonly Effect[]
}

type Step = [frames: number, pose: Pose]

const hold = (pose: Pose, frames: number): Pose[] => Array(frames).fill(pose)
const act = (...steps: Step[]): Pose[] => steps.flatMap(([frames, pose]) => hold(pose, frames))
const repeat = (times: number, ...steps: Step[]): Pose[] => Array.from({ length: times }, () => act(...steps)).flat()

const STEP_A = [0, 2]
const STEP_B = [1, 3]
/** Ele vai para a esquerda e sobram as colunas 6 a 9 para um objeto. */
const scene = (...steps: Step[]): Pose[] =>
  act([2, { x: -2, lift: STEP_A }], ...steps.map(([n, pose]): Step => [n, { x: -4, ...pose }]), [2, { x: -2, lift: STEP_B }])

export const STAND: Pose = {}
const BLINK: Pose = { eyes: 'shut' }

const puff: Effect[] = [[1, 1, '·', SOFT], [8, 1, '·', SOFT]]
const puffWide: Effect[] = [[0, 1, '˙', SOFT], [9, 1, '˙', SOFT]]

const HOP = act([2, { y: 'low' }], [1, { arms: 'up' }], [2, { y: 'air', arms: 'up', fx: puff }], [1, { y: 'low', fx: puff }], [2, { fx: puffWide }])

const rod: Effect[] = [[6, 0, '─', SOFT], [7, 0, '┐', SOFT], [7, 1, '│', SOFT]]
const balloon: Effect[] = [[8, 0, '○', PINK], [8, 1, '│', SOFT]]
const laptop: Effect[] = [[6, 1, '▂', SOFT], [7, 1, '▂', SOFT], [8, 1, '/', SOFT]]
const waves = (phase: number): Effect[] => Array.from({ length: 10 }, (_, col) => [col, 1, (col + phase) % 2 ? '~' : '-', BLUE])

/** Todas as animações, na ordem em que passam. As mais agitadas ficam longe uma da outra. */
export const ACTS: Record<string, readonly Pose[]> = {
  olhadinha: act([8, { eyes: 'left' }], [2, STAND], [8, { eyes: 'right' }]),
  pulinho: [...HOP, STAND, ...HOP],
  piscadaDupla: [BLINK, STAND, BLINK],
  pescaria: scene(
    [12, { arms: 'right', eyes: 'right', fx: rod }],
    [1, { arms: 'right', eyes: 'shut', fx: rod }],
    [7, { arms: 'right', eyes: 'right', fx: rod }],
    [2, { arms: 'right', eyes: 'down', fx: [...rod, [8, 1, '·', BLUE]] }],
    [2, { arms: 'right', eyes: 'down', fx: [...rod, [6, 1, '·', BLUE]] }],
    [8, { arms: 'up', fx: [[7, 0, 'α', BLUE]] }],
  ),
  batePe: repeat(3, [2, { lift: [3] }], [2, STAND]),
  pensando: act(
    [5, { eyes: 'right', fx: [[8, 0, '·', SOFT]] }],
    [14, { eyes: 'right', fx: [[8, 0, '·', SOFT], [9, 0, '°', SOFT]] }],
    [3, { eyes: 'right', fx: [[9, 0, '·', SOFT]] }],
  ),
  esconde: act(
    [2, { y: 'low' }],
    [2, { y: 'half' }],
    [8, { y: 'gone' }],
    [6, { y: 'half', eyes: 'left' }],
    [6, { y: 'half', eyes: 'right' }],
    [1, { y: 'half', eyes: 'shut' }],
    [3, { y: 'half' }],
    [2, { y: 'low' }],
  ),
  piscadela: hold({ eyes: 'wink' }, 3),
  danca: [0, 1, 2, 3].flatMap(beat => {
    const isLeft = beat % 2 === 0
    const [col, char, color] = isLeft ? ([9, '♪', BLUE] as const) : ([0, '♫', PINK] as const)
    const side = { x: isLeft ? -2 : 2, arms: isLeft ? 'left' : 'right' } as const
    return act(
      [2, { ...side, lift: STEP_A, fx: [[col, 1, char, color]] }],
      [2, { ...side, lift: STEP_B, fx: [[col, 0, char, color]] }],
      [1, STAND],
    )
  }),
  coracao: repeat(3, [3, { eyes: 'right', fx: [[8, 0, '♥', PINK]] }], [2, { eyes: 'right', fx: [[8, 0, '♥', SOFT]] }]),
  passeio: act(
    [3, { x: -1, lift: STEP_A }],
    [3, { x: -2, lift: STEP_B }],
    [12, { x: -2 }],
    [1, { x: -2, eyes: 'shut' }],
    [6, { x: -2 }],
    [3, { x: -1, lift: STEP_A }],
  ),
  plantinha: scene(
    [5, { eyes: 'right', fx: [[8, 1, '.', SOFT]] }],
    [3, { eyes: 'right', arms: 'right', fx: [[8, 0, "'", BLUE], [8, 1, '.', SOFT]] }],
    [6, { eyes: 'right', fx: [[8, 1, 'ı', GREEN]] }],
    [3, { eyes: 'right', arms: 'right', fx: [[8, 0, "'", BLUE], [8, 1, 'ı', GREEN]] }],
    [8, { eyes: 'right', fx: [[8, 1, '♣', GREEN]] }],
    [4, { arms: 'up', fx: [[8, 1, '♣', GREEN]] }],
  ),
  brilho: ['·', '✧', '·'].flatMap(char => hold({ fx: [[8, 0, char, GOLD]] }, 3)),
  giro: [
    ...repeat(2, ...(['right', 'turnRight', 'shut', 'turnLeft', 'left'] as const).map((eyes): Step => [1, { eyes }]), [1, STAND]),
    ...repeat(2, [2, { x: -1, eyes: 'shut', fx: [[0, 0, '✧', GOLD]] }], [2, { x: 1, eyes: 'shut', fx: [[9, 0, '✧', GOLD]] }]),
  ],
  soneca: act(
    [4, { y: 'low' }],
    [5, { y: 'low', eyes: 'shut' }],
    [5, { y: 'low', eyes: 'shut', fx: [[8, 1, 'z', SOFT]] }],
    [5, { y: 'low', eyes: 'shut', fx: [[8, 0, 'z', SOFT]] }],
    [6, { y: 'low', eyes: 'shut', fx: [[8, 1, 'z', SOFT], [9, 0, 'Z', SOFT]] }],
    [5, { y: 'low', eyes: 'shut', fx: [[9, 0, 'z', SOFT]] }],
    [4, { y: 'low' }],
  ),
  bolinha: repeat(4, [2, { x: -2, eyes: 'right', fx: [[8, 0, '●', PINK]] }], [2, { x: -2, eyes: 'down', fx: [[8, 1, '●', PINK]] }]),
  neve: repeat(
    2,
    [4, { eyes: 'left', fx: [[1, 0, '*', WHITE], [9, 1, '*', SOFT]] }],
    [4, { eyes: 'left', fx: [[1, 1, '*', WHITE], [8, 0, '*', SOFT]] }],
    [4, { eyes: 'right', fx: [[0, 0, '*', SOFT], [8, 1, '*', WHITE]] }],
    [4, { eyes: 'right', fx: [[0, 1, '*', SOFT], [9, 0, '*', WHITE]] }],
  ),
  frio: act([3, { tint: BLUE }], ...Array.from({ length: 8 }, (_, i): Step => [1, { x: i % 2, tint: BLUE }]), [3, { tint: BLUE, eyes: 'shut' }]),
  saltoEstrela: act(
    [3, { y: 'low', eyes: 'shut' }],
    [1, { arms: 'up', fx: puff }],
    [1, { y: 'air', arms: 'up', fx: [[1, 0, '·', GOLD], [8, 0, '·', PINK]] }],
    [3, { y: 'air', arms: 'up', fx: [[0, 0, '✦', GOLD], [9, 0, '✧', PINK]] }],
    [1, { y: 'low', fx: puff }],
    [2, { fx: puffWide }],
  ),
  senta: act([14, { y: 'low' }], [1, { y: 'low', eyes: 'shut' }], [12, { y: 'low' }]),
  ideia: act(
    [8, { eyes: 'right', fx: [[8, 0, '?', SOFT]] }],
    [4, { eyes: 'left', fx: [[8, 0, '?', SOFT]] }],
    [1, BLINK],
    [2, { y: 'air', arms: 'up', fx: [[8, 0, '!', GOLD]] }],
    [7, { arms: 'right', fx: [[8, 0, '!', GOLD]] }],
  ),
  bolhas: act(
    [3, { x: -2, eyes: 'right', fx: [[7, 1, '°', BLUE]] }],
    [3, { x: -2, eyes: 'right', fx: [[8, 0, 'o', BLUE]] }],
    [3, { x: -2, eyes: 'right', fx: [[9, 0, '○', BLUE], [7, 1, '°', BLUE]] }],
    [3, { x: -2, eyes: 'right', fx: [[9, 0, '·', BLUE], [8, 0, 'o', BLUE]] }],
    [4, { x: -2, eyes: 'right', fx: [[9, 0, '○', BLUE]] }],
    [2, { x: -2, eyes: 'wink', fx: [[9, 0, '·', BLUE]] }],
  ),
  aceno: repeat(2, [3, { arms: 'right' }], [3, STAND]),
  saiDeCena: Array.from({ length: 15 }, (_, i): Step => [
    2,
    { x: i < 8 ? (i + 1) * 2 : (i - 15) * 2, eyes: 'right', lift: i % 2 ? STEP_A : STEP_B },
  ]).flatMap(step => act(step)),
  cantarola: act(
    [5, { x: -1, fx: [[9, 1, '♪', BLUE]] }],
    [5, { fx: [[9, 0, '♪', BLUE]] }],
    [3, { fx: [[9, 0, '·', BLUE]] }],
  ),
  digitando: scene(
    ...[0, 1, 2, 3, 4, 5].flatMap((i): Step[] => [
      [2, { eyes: 'right', fx: laptop }],
      [1, { eyes: 'right', arms: 'right', fx: [...laptop, [7 + (i % 2), 0, '·', GREEN]] }],
    ]),
    [6, { eyes: 'right', fx: laptop }],
  ),
  chuva: repeat(
    3,
    [2, { y: 'low', fx: [[1, 0, "'", BLUE], [8, 1, ',', BLUE]] }],
    [2, { y: 'low', fx: [[1, 1, ',', BLUE], [9, 0, "'", BLUE]] }],
    [2, { y: 'low', eyes: 'shut', fx: [[0, 0, "'", BLUE], [9, 1, ',', BLUE]] }],
    [2, { y: 'low', fx: [[0, 1, ',', BLUE], [8, 0, "'", BLUE]] }],
  ),
  espreguica: act([6, { arms: 'up', eyes: 'shut' }], [2, { arms: 'up' }]),
  chute: scene(
    [5, { eyes: 'right', fx: [[7, 1, '●', WHITE]] }],
    [2, { eyes: 'right', lift: [2, 3], fx: [[7, 1, '●', WHITE]] }],
    [1, { eyes: 'right', lift: [3], fx: [[8, 1, '●', WHITE]] }],
    [1, { eyes: 'right', fx: [[9, 0, '●', WHITE]] }],
    [5, { arms: 'up' }],
  ),
  vagalume: act(
    ...([[9, 1], [8, 0], [9, 0], [8, 1]] as const).map(([col, row]): Step => [3, { eyes: 'right', fx: [[col, row, '•', GOLD]] }]),
    [3, STAND],
    ...([[1, 1], [0, 0], [1, 0]] as const).map(([col, row]): Step => [3, { eyes: 'left', fx: [[col, row, '•', GOLD]] }]),
  ),
  flexao: [
    ...repeat(4, [3, { y: 'low' }], [3, STAND]),
    ...act([6, { arms: 'up', eyes: 'shut', fx: [[9, 0, "'", BLUE]] }]),
  ],
  cafezinho: scene(
    [4, { eyes: 'right', fx: [[7, 1, 'u', WHITE], [7, 0, '˙', SOFT]] }],
    [4, { eyes: 'right', fx: [[7, 1, 'u', WHITE], [7, 0, '°', SOFT]] }],
    [6, { eyes: 'shut', arms: 'right', fx: [[6, 0, 'u', WHITE]] }],
    [4, { eyes: 'right', fx: [[7, 1, 'u', WHITE], [7, 0, '˙', SOFT]] }],
  ),
  moonwalk: act(
    [2, { x: 2, lift: STEP_A }],
    ...Array.from({ length: 9 }, (_, i): Step => [2, { x: 4 - i, eyes: 'right', lift: i % 2 ? STEP_A : STEP_B }]),
    [2, { x: -2, lift: STEP_A }],
  ),
  espirro: act(
    [4, BLINK],
    [3, { arms: 'up', eyes: 'shut' }],
    [1, { y: 'low', eyes: 'shut', fx: [[8, 1, '•', SOFT], [8, 0, '·', SOFT], [9, 1, '·', SOFT]] }],
    [2, { y: 'low', eyes: 'shut', fx: [[9, 0, '·', SOFT], [9, 1, '˙', SOFT]] }],
    [2, STAND],
    [1, BLINK],
  ),
  balao: act(
    [4, { arms: 'right', eyes: 'right', fx: balloon }],
    [14, { y: 'air', arms: 'right', fx: balloon }],
    [1, { y: 'air', arms: 'right', eyes: 'right', fx: [[8, 0, '×', PINK]] }],
    [2, { y: 'low', eyes: 'shut', fx: puff }],
    [2, { fx: puffWide }],
  ),
  sol: act(
    [4, { eyes: 'right', fx: [[9, 1, '☼', GOLD]] }],
    [4, { eyes: 'right', fx: [[9, 0, '☼', GOLD]] }],
    [8, { arms: 'up', eyes: 'shut', fx: [[9, 0, '☼', GOLD]] }],
    [4, { fx: [[9, 0, '☼', GOLD]] }],
  ),
  pontaDePe: act(
    ...[-1, -2, -3, -4].map((x): Step => [3, { x, eyes: 'left', lift: x % 2 ? STEP_A : STEP_B }]),
    [6, { x: -4, eyes: 'right' }],
    ...[-3, -2, -1].map((x): Step => [1, { x, eyes: 'right', lift: x % 2 ? STEP_A : STEP_B }]),
  ),
  rock: repeat(
    4,
    [2, { eyes: 'down', fx: [[9, 0, '♫', PINK]] }],
    [2, { arms: 'right', fx: [[0, 0, '♪', BLUE]] }],
  ),
  magica: scene(
    [3, { arms: 'right', eyes: 'right' }],
    [2, { arms: 'right', eyes: 'right', fx: [[6, 0, '✧', GOLD]] }],
    [2, { arms: 'right', eyes: 'right', fx: [[7, 0, '✦', GOLD], [7, 1, '✧', PINK]] }],
    [2, { arms: 'right', eyes: 'right', fx: [[8, 1, '✧', GOLD]] }],
    [9, { eyes: 'right', fx: [[8, 1, '♦', PINK]] }],
  ),
  caixa: act(
    [2, { x: -2, lift: STEP_A }],
    ...[-4, -2, 0, 2].flatMap((x, i): Step[] => [
      [2, { x, eyes: 'right', lift: STEP_A, fx: [[6 + i, 1, '■', GOLD]] }],
      [2, { x, eyes: 'right', lift: STEP_B, fx: [[6 + i, 1, '■', GOLD]] }],
    ]),
    [5, { x: 2, eyes: 'shut', fx: [[9, 1, '■', GOLD]] }],
    [2, { x: 1, lift: STEP_A }],
  ),
  nada: act(...[-2, -1, 0, 1, 2, 1, 0].map((x, i): Step => [3, { y: 'half', x, arms: i % 2 ? 'left' : 'right', fx: waves(i) }]), [2, { y: 'low' }]),
  puf: act(
    [2, { y: 'low', eyes: 'shut' }],
    [2, { y: 'gone', fx: [[4, 0, '✧', GOLD], [3, 1, '·', SOFT], [5, 1, '·', SOFT]] }],
    [3, { y: 'gone', fx: [[4, 0, '·', SOFT]] }],
    [4, { y: 'gone' }],
    [2, { y: 'gone', fx: [[6, 0, '✧', GOLD], [5, 1, '·', SOFT], [7, 1, '·', SOFT]] }],
    [8, { x: 3, eyes: 'left' }],
    [2, { x: 1, lift: STEP_A }],
  ),
}

/** Um gesto por vez, com 1,5 a 2,5 segundos parado entre eles, vestidos para a época. */
export const working = (season?: Season): readonly Pose[] =>
  Object.values(ACTS).flatMap((frames, i) => {
    // o enfeite que cai ainda passa pelo começo da pausa: há gestos curtos demais para ele ser visto
    const shown = [...frames, ...hold(STAND, 8)]
    return [...(season ? dress(shown, season, i) : shown), ...hold(STAND, 4 + ((i * 5) % 9))]
  })

export const IDLE: readonly Pose[] = [...hold(STAND, 30), BLINK, ...hold(STAND, 40), BLINK, STAND, BLINK]
