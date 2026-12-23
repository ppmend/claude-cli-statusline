// O que passa da altura da barra (gorro, orelhas, bandeirinhas), desenhado na linha logo acima dela.
import type { ClientModule } from 'claude-code'

import { cells, hatRow } from './mascote'

const ansi = (color?: string) => color && `ansi256(${color})`

const Gorro: ClientModule<{ line: string; barRows: number }> = ({ line, barRows }, surface) => {
  const { Box, Text } = surface.elements
  const row = hatRow(surface.beneath, surface.columns, barRows)
  if (row === undefined) return <Box />

  return (
    <Box marginTop={row} height={1}>
      {cells(line).map(({ char, color, back }) => <Text color={ansi(color)} backgroundColor={ansi(back)}>{char}</Text>)}
    </Box>
  )
}

export default Gorro
