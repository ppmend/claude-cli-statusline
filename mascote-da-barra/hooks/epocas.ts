// As épocas do ano: quando começam, o figurino e no que cada objeto das animações se transforma.
import type { Effect, Pose } from './gestos'

const RED = '167'
const WHITE = '252'
const GREEN = '71'
const GOLD = '179'
const PINK = '175'
const BLUE = '74'
const PURPLE = '98'
const PUMPKIN = '208'
const BROWN = '137'
const SOFT = '245'
const INK: Record<string, string> = { R: RED, W: WHITE, G: GREEN, Y: GOLD, P: PINK, B: BLUE, V: PURPLE, O: PUMPKIN, M: BROWN }

type Glyph = readonly [char: string, color: string]

export type Season = {
  name: string
  isOn: (day: number, year: number) => boolean
  // o figurino em pixels, de cima para baixo: 2 linhas acima da cabeça, cabeça, olhos, braços e pernas. Ponto deixa como está
  wear?: readonly string[]
  tint?: string // cor do corpo
  eyes?: string // cor dos olhos, se acesos
  sky?: readonly Effect[] // enfeites parados acima dele
  swap: Record<string, Glyph> // objeto da animação => objeto da época
  inks: readonly [string, string] // cores do que não tem troca
  falls: readonly Glyph[] // enfeite que cai ao lado, nos gestos sem objeto
}

const DAY = 86_400_000
export const dayOf = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / DAY

/** Domingo de Páscoa pelo algoritmo de Meeus. */
export function easter(year: number): number {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((8 * b + 13) / 25) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114
  return dayOf(year, Math.floor(n / 31), (n % 31) + 1)
}

/** Primeiro domingo do Advento: o quarto domingo antes do Natal. */
export function advent(year: number): number {
  const eve = dayOf(year, 12, 24)
  return eve - new Date(eve * DAY).getUTCDay() - 21
}

const between = (from: [month: number, day: number], to: [month: number, day: number]) => (day: number, year: number) =>
  day >= dayOf(year, ...from) && day <= dayOf(year, ...to)

const HEART: Glyph = ['♥', RED]
const PALE_HEART: Glyph = ['♥', PINK]

/** Se duas épocas coincidem, vale a primeira da lista. */
export const SEASONS: readonly Season[] = [
  {
    name: 'Natal', // do Advento ao Dia de Reis
    isOn: (day, year) => day >= advent(year) || day <= dayOf(year, 1, 6),
    wear: ['....RRRRRRWW', '..WWWWWWWW..', '', '', '..RRRRRRRR..', '..RRRRRRRR..'],
    swap: {
      '●': ['●', RED], '○': ['●', GOLD], o: ['●', GREEN], '■': ['■', RED], '♦': ['★', GOLD], '☼': ['★', GOLD], α: ['★', GOLD],
      '♣': ['▲', GREEN], ı: ['^', GREEN], '*': ['*', WHITE], "'": ['*', WHITE], ',': ['·', WHITE], '✧': ['*', WHITE], '✦': ['★', GOLD],
      '•': ['•', RED], '♥': HEART, '♪': ['♪', RED], '♫': ['♫', GREEN], u: ['u', RED],
    },
    inks: [WHITE, RED],
    falls: [['*', WHITE], ['●', RED], ['▲', GREEN], ['★', GOLD]],
  },
  {
    name: 'Carnaval', // de sexta a terça
    isOn: (day, year) => day >= easter(year) - 51 && day <= easter(year) - 47,
    wear: ['..G.Y..P.B..', '..GGYYPPBB..'],
    swap: {
      '●': ['●', PINK], '○': ['○', GOLD], '■': ['■', PURPLE], '♦': ['♦', GREEN], '☼': ['★', GOLD], α: ['♫', GOLD], '♣': ['♣', PINK],
      '*': ['▪', PINK], "'": ['▪', GOLD], ',': ['▪', GREEN], '✧': ['★', PINK], '✦': ['★', GOLD], '•': ['▪', GOLD],
      '♪': ['♪', GREEN], '♫': ['♫', GOLD], '~': ['~', PINK], '-': ['~', GREEN],
    },
    inks: [GOLD, PINK],
    falls: [['▪', PINK], ['▪', GOLD], ['▪', GREEN], ['▪', BLUE]],
  },
  {
    name: 'Páscoa', // do Domingo de Ramos à oitava da Páscoa
    isOn: (day, year) => Math.abs(day - easter(year)) <= 7,
    wear: ['..WP....WP..', '..WP....WP..'],
    swap: {
      '●': ['0', PINK], '○': ['0', BLUE], o: ['0', GREEN], '■': ['■', BROWN], '♦': ['0', GOLD], α: ['▼', PUMPKIN], '♣': ['▼', PUMPKIN],
      ı: ['ı', GREEN], '*': ['♣', GREEN], "'": ['0', PINK], ',': ['·', GREEN], '✧': ['0', GOLD], '✦': ['0', PINK], '•': ['0', GOLD], u: ['u', BROWN],
    },
    inks: [PINK, GREEN],
    falls: [['0', PINK], ['▼', PUMPKIN], ['0', BLUE], ['♣', GREEN]],
  },
  {
    name: 'Dia dos Namorados',
    isOn: between([6, 10], [6, 12]),
    tint: PINK,
    sky: [[5, -1, '♥', RED]],
    swap: {
      '●': HEART, '○': PALE_HEART, o: PALE_HEART, '■': ['■', PINK], '♦': HEART, '☼': HEART, α: HEART, '♣': ['♣', RED], '*': PALE_HEART,
      "'": PALE_HEART, ',': ['·', PINK], '✧': PALE_HEART, '✦': HEART, '•': PALE_HEART, '!': HEART, '♥': HEART,
    },
    inks: [PINK, RED],
    falls: [HEART, PALE_HEART],
  },
  {
    name: 'Festas Juninas',
    isOn: between([6, 1], [6, 30]),
    wear: ['', '', '', '', '..RRYYRRYY..', '..RRYYRRYY..'],
    sky: [[0, -1, '▼', RED], [2, -1, '▼', BLUE], [4, -1, '▼', GOLD], [6, -1, '▼', GREEN], [8, -1, '▼', PINK]],
    swap: {
      '●': ['●', GOLD], '○': ['♦', RED], '■': ['■', BROWN], '♦': ['♦', GOLD], '☼': ['▲', PUMPKIN], α: ['▼', GREEN], '*': ['▼', BLUE],
      "'": ['▼', RED], ',': ['▼', GOLD], '✧': ['▼', PINK], '✦': ['▼', GOLD], '•': ['•', PUMPKIN], '♪': ['♪', GOLD], '♫': ['♫', RED], u: ['u', BROWN],
    },
    inks: [GOLD, RED],
    falls: [['▼', RED], ['▼', BLUE], ['▲', PUMPKIN], ['▼', GOLD]],
  },
  {
    name: 'Semana da Pátria',
    isOn: between([9, 1], [9, 7]),
    wear: ['', '', '', '', '..GGYYYYGG..', '..GGYYYYGG..'],
    swap: {
      '●': ['●', GREEN], '○': ['●', BLUE], '■': ['■', GREEN], '♦': ['♦', GOLD], '☼': ['♦', GOLD], α: ['★', WHITE], '♣': ['♣', GREEN],
      '*': ['★', GREEN], "'": ['▪', GREEN], ',': ['▪', GOLD], '✧': ['★', WHITE], '✦': ['★', GOLD], '•': ['★', GOLD],
      '♪': ['♪', GREEN], '♫': ['♫', GOLD], '~': ['~', GREEN], '-': ['-', GOLD],
    },
    inks: [GREEN, GOLD],
    falls: [['★', GOLD], ['♦', GREEN], ['★', WHITE], ['♦', GOLD]],
  },
  {
    name: 'Dia das Crianças',
    isOn: between([10, 5], [10, 12]),
    wear: ['RRRR....BBBB', '....YYYY....', '', '', '..RRYYGGBB..', '..RRYYGGBB..'],
    swap: {
      '●': ['●', RED], '○': ['○', BLUE], '■': ['■', BLUE], '♦': ['♦', PINK], '☼': ['☼', GOLD], α: ['♦', GREEN], '*': ['●', BLUE],
      "'": ['▪', PINK], ',': ['▪', GREEN], '✧': ['■', PINK], '✦': ['●', GOLD], '•': ['♦', GOLD], u: ['u', PINK],
    },
    inks: [BLUE, RED],
    falls: [['■', RED], ['●', BLUE], ['♦', GOLD], ['■', GREEN]],
  },
  {
    name: 'Halloween',
    isOn: between([10, 24], [10, 31]),
    wear: ['', '....GG......'],
    tint: '172',
    eyes: '221',
    swap: {
      '●': ['●', PUMPKIN], '○': ['Ω', WHITE], o: ['Ω', SOFT], '■': ['■', PURPLE], '♦': ['†', WHITE], '☼': ['○', GOLD], α: ['¤', SOFT],
      '♣': ['●', PUMPKIN], '*': ['^', PURPLE], "'": ['¤', SOFT], ',': ['·', PURPLE], '✧': ['^', PURPLE], '✦': ['Ω', WHITE], '•': ['•', GREEN],
      '♥': ['♥', PURPLE], '♪': ['♪', PURPLE], '♫': ['♫', PUMPKIN], u: ['u', GREEN],
    },
    inks: [PURPLE, GREEN],
    falls: [['^', PURPLE], ['●', PUMPKIN], ['Ω', WHITE], ['¤', SOFT]],
  },
]

/** A época de uma data, no fuso do computador; nenhuma fora dos períodos festivos. */
export function seasonOn(date: Date): Season | undefined {
  const year = date.getFullYear()
  const day = dayOf(year, date.getMonth() + 1, date.getDate())
  return SEASONS.find(season => season.isOn(day, year))
}

/** A cor do figurino em um pixel; a linha 0 é a da cabeça e as negativas ficam acima dela. */
export const inkAt = (season: Season | undefined, px: number, row: number): string | undefined => INK[season?.wear?.[row + 2]?.[px] ?? '.']

const DRIFT = [[0, 0], [0, 1], [9, 0], [9, 1]] as const

/** Veste uma animação: troca os objetos pelos da época ou, se ela não tem nenhum, deixa cair um enfeite ao lado. */
export function dress(frames: readonly Pose[], season: Season, index: number): Pose[] {
  const hasObject = frames.some(pose => pose.fx?.some(([, , char]) => season.swap[char]))
  const ornament = season.falls[index % season.falls.length]!
  return frames.map((pose, i) => {
    const fx = (pose.fx ?? []).map(([col, row, char]): Effect => [col, row, ...(season.swap[char] ?? ([char, season.inks[col % 2]!] as const))])
    if (!hasObject) fx.push([...DRIFT[(index + (i >> 2)) % DRIFT.length]!, ...ornament])
    return { ...pose, fx }
  })
}
