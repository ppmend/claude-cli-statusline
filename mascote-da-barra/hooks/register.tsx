import { atom, read, update } from 'claude-code'
import type { Register, Timer } from 'claude-code'

import { seasonOn } from './epocas'
import { COLS, FRAME_MS, beside, cells, frameAt } from './mascote'

const art = atom({ plugin: 'mascote-da-barra', key: 'art' } as const, frameAt(0, false, seasonOn(new Date())))
const MARGIN = 2 // colunas que o Claude Code deixa livres à direita da barra
const ansi = (color?: string) => color && `ansi256(${color})`

export const register: Register = on => {
  let isWorking = false
  let season = seasonOn(new Date())
  let tick = 0
  let shown = ''
  let timer: Timer | undefined
  let barRows = 0 // altura da barra em que o mascote coube; 0 se não coube

  on('session.start', ($, e, next) => {
    timer?.cancel() // o evento se repete na mesma sessão
    timer = $.clock.every(FRAME_MS, () => {
      tick += 1
      if (tick % 500 === 0) season = seasonOn(new Date()) // 1 vez por minuto: a sessão pode virar o dia aberta
      const now = frameAt(tick, isWorking, season)
      if (now === shown) return
      shown = now
      void update($, art, () => now)
    })

    return next(e)
  })

  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    isWorking = e.props.isWorking
    const { columns, maxRows } = e.props
    const before = e.props.text ?? ''
    const text = beside(before, columns, maxRows, await read($, art))
    barRows = text === before ? 0 : text.split('\n').length

    return next({ ...e, props: { ...e.props, text } })
  })

  // o que passa da altura da barra flutua sobre a régua, sem criar linha; o layout clássico não tem esse espaço
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const above = cells((await read($, art)).split('\n')[0]!)
    if (!barRows || above.every(cell => cell.char === ' ')) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box width={0} height={1}>
        <Box position="absolute" bottom={barRows + 1} right={MARGIN} width={COLS} height={1}>
          {above.map(({ char, color, back }) => <Text color={ansi(color)} backgroundColor={ansi(back)}>{char}</Text>)}
        </Box>
      </Box>
    )
  })
}
