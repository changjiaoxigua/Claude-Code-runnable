import * as React from 'react';
import { Box, Text } from '../../ink.js';

// YW pixel art — 9 cols × 3 rows, matches Clawd component dimensions
// Y: top arms at cols 1,3 → junction (all three cols 1-3) → stem col 2
// W: outer cols 5,9 → three peaks cols 5,7,9 → valleys cols 6,8
// Row 1: █ █ █   █   Y(1,3) + W(5,9)
// Row 2: ███ █ █ █   Y(1,2,3) + W(5,7,9)
// Row 3:  █   █ █    Y(2) + W(6,8)
export function YWLogo() {
  return (
    <Box flexDirection="column">
      <Text color="clawd_body">{'█ █ █   █'}</Text>
      <Text color="clawd_body">{'███ █ █ █'}</Text>
      <Text color="clawd_body">{' █   █ █ '}</Text>
    </Box>
  );
}
