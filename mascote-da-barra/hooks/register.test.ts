import { expect, test } from 'claude-code/testing'

import { SEASONS, dress, seasonOn } from './epocas'
import { ACTS } from './gestos'
import { beside, draw, frameAt, hatRow } from './mascote'

const TEXT = 'linha 1\nlinha 2'
const plain = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '')
const outline = (s: string) => plain(s.replace(/;48;5;\d+m./g, 'm█')) // caractere de 2 cores está cheio
const ART = frameAt(0, false)
const LOOKS = [undefined, ...SEASONS]

test('a barra ganha o mascote, mantém o texto e a altura', async () => {
  const rows = plain(beside(TEXT, 100, 5, ART)).split('\n')
  expect(rows.length).toBe(2)
  expect(rows[0]!.startsWith('linha 1 ')).toBe(true)
  expect(rows[1]!.startsWith('linha 2 ')).toBe(true)
  expect(rows.join('')).toMatch(/█/)
  expect(plain(beside(`${TEXT}\nlinha 3`, 100, 5, ART)).split('\n')[2]).toBe('linha 3')
})

test('sem espaço ou com barra de 1 linha, o texto sai como veio', async () => {
  expect(beside(TEXT, 16, 5, ART)).toBe(TEXT)
  expect(beside(TEXT, 100, 1, ART)).toBe(TEXT)
  expect(beside('linha 1', 100, 5, ART)).toBe('linha 1')
})

// um teste por época: juntas, passam do tempo limite em máquina ocupada
for (const season of LOOKS) {
  const name = season?.name ?? 'sem época'

  test(`${name}: quadros com a linha da régua e 2 da barra, de 10 colunas, e ritmo no meio termo`, async () => {
    const frames = Array.from({ length: 1600 }, (_, tick) => frameAt(tick, true, season))
    expect(frames.every(frame => plain(frame).split('\n').map(row => row.length).join() === '10,10,10')).toBe(true)
    const still = frames.filter(frame => frame === frameAt(0, false, season)).length / frames.length
    const perSecond = frames.filter((frame, i) => i > 0 && frame !== frames[i - 1]).length / (frames.length * 0.12)
    expect(still).toBeGreaterThan(0.3)
    expect(perSecond).toBeGreaterThan(1.5)
    expect(perSecond).toBeLessThan(3)
  })

  test(`${name}: 42 animações diferentes, cada uma com um elemento da época`, async () => {
    const worn = Object.values(ACTS).map((frames, i) => (season ? dress(frames, season, i) : frames))
    expect(new Set(worn.map(frames => frames.map(pose => draw(pose, season).join()).join('|'))).size).toBe(42)
    for (const [i, frames] of worn.entries()) {
      const effects = frames.flatMap(pose => pose.fx ?? [])
      for (const [col, row, char] of effects) {
        expect(char).toMatch(/^[^\p{Emoji_Presentation}]$/u)
        expect(col >= 0 && col < 10 && (row === 0 || row === 1)).toBe(true)
      }
      if (!season) continue
      const own = [...Object.values(season.swap), ...season.falls].map(glyph => glyph.join())
      const isDressed = effects.some(([, , char, color]) => own.includes(`${char},${color}`))
      expect(isDressed ? '' : `${name}: ${Object.keys(ACTS)[i]}`).toBe('')
    }
  })
}

test('o figurino é bem formado e nunca muda o contorno dos braços e das pernas', async () => {
  for (const season of SEASONS) {
    for (const row of season.wear ?? []) expect(row).toMatch(/^([.RWGYPBVOM]{12})?$/)
    for (const [col, row, char] of season.sky ?? []) {
      expect(char).toMatch(/^[^\p{Emoji_Presentation}]$/u)
      expect(col >= 0 && col < 10 && row === -1).toBe(true)
    }
    const unlit = { ...season, eyes: undefined } // olho aceso preenche o furo
    for (const { fx, ...body } of new Set(Object.values(ACTS).flat())) {
      expect(outline(draw(body, unlit)[2]!)).toBe(outline(draw(body)[2]!))
    }
  }
})

test('o gorro fica logo acima da barra com qualquer altura de rodapé', async () => {
  type Row = [kind: 'interface' | 'conversation', x: number, y: number, columns: number, rows: number]
  const find = (...shapes: Row[]) => hatRow(shapes.map(([kind, x, y, columns, rows]) => ({ kind, x, y, columns, rows })), 38, 2)
  const prompt: Row[] = [['interface', 0, 0, 38, 6], ['conversation', 0, 11, 38, 1], ['conversation', 0, 13, 38, 1]]
  // medidas de uma sessão real: sem agentes, com 3 e com 1 rodando
  expect(find(['interface', 0, 0, 38, 6], ['interface', 0, 19, 38, 2], ['conversation', 0, 16, 38, 1], ['conversation', 0, 18, 38, 1])).toBe(18)
  expect(find(...prompt, ['interface', 0, 14, 38, 2], ['interface', 18, 19, 20, 3])).toBe(13)
  expect(find(['interface', 0, 16, 38, 2], ['interface', 18, 21, 20, 1], ['conversation', 0, 13, 38, 1], ['conversation', 0, 15, 38, 1])).toBe(15)
  // aviso entre a régua e a barra: o gorro desce junto com o corpo, ou some se o texto chega até ele
  expect(find(...prompt, ['interface', 0, 15, 38, 2])).toBe(14)
  expect(find(...prompt, ['interface', 0, 14, 38, 1], ['interface', 0, 15, 38, 2])).toBe(undefined)
  // 2 agentes têm a altura da barra, mas vêm depois dela
  expect(find(...prompt, ['interface', 0, 14, 38, 2], ['interface', 0, 19, 38, 2])).toBe(13)
  // sem régua ou sem barra à vista: melhor sem gorro do que gorro solto
  expect(find(['interface', 0, 0, 38, 22])).toBe(undefined)
  expect(find(...prompt)).toBe(undefined)
})

test('cada época começa e termina no dia certo', async () => {
  const on = (iso: string) => seasonOn(new Date(`${iso}T12:00:00`))?.name
  const cases: [string, string | undefined][] = [
    ['2026-11-28', undefined], ['2026-11-29', 'Natal'], ['2026-12-22', 'Natal'], ['2027-01-01', 'Natal'], ['2027-01-06', 'Natal'], ['2027-01-07', undefined],
    ['2027-11-27', undefined], ['2027-11-28', 'Natal'], ['2028-12-02', undefined], ['2028-12-03', 'Natal'],
    ['2027-02-04', undefined], ['2027-02-05', 'Carnaval'], ['2027-02-09', 'Carnaval'], ['2027-02-10', undefined], ['2028-02-29', 'Carnaval'],
    ['2027-03-20', undefined], ['2027-03-21', 'Páscoa'], ['2027-03-28', 'Páscoa'], ['2027-04-04', 'Páscoa'], ['2027-04-05', undefined], ['2028-04-16', 'Páscoa'],
    ['2027-06-01', 'Festas Juninas'], ['2027-06-10', 'Dia dos Namorados'], ['2027-06-12', 'Dia dos Namorados'], ['2027-06-24', 'Festas Juninas'], ['2027-07-01', undefined],
    ['2027-09-07', 'Semana da Pátria'], ['2027-09-08', undefined], ['2027-10-12', 'Dia das Crianças'], ['2027-10-13', undefined], ['2027-10-31', 'Halloween'], ['2027-11-01', undefined],
  ]
  for (const [iso, name] of cases) expect(`${iso} ${on(iso)}`).toBe(`${iso} ${name}`)
})
