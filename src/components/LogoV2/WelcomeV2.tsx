import React from 'react';
import { Box, Text } from 'src/ink.js';

const WELCOME_V2_WIDTH = 58;
const SEP = '…'.repeat(WELCOME_V2_WIDTH);

export function WelcomeV2() {
  return (
    <Box flexDirection="column" width={WELCOME_V2_WIDTH}>
      {/* 第1行：标题 + 版本号 */}
      <Text>
        <Text color="claude">{'欢迎使用 YW AI 助手'} </Text>
        <Text dimColor>v{MACRO.VERSION} </Text>
      </Text>

      {/* 第2行：出品方 */}
      <Text dimColor>{'数据中心·运维支持部'}</Text>

      {/* 第3行：分隔线 */}
      <Text>{SEP}</Text>

      {/* 第4行：空行 */}
      <Text>{' '}</Text>

      {/* YW 像素字（第5–7行） */}
      {/* Y: █▄█  W: █   █  ── 中间1空格，共9列，左侧缩进20格 */}
      <Text>{'                    '}<Text color="clawd_body">{'█▄█ █   █'}</Text></Text>
      <Text>{'                    '}<Text color="clawd_body">{' █  ▀▄▀▄▀'}</Text></Text>
      <Text>{'                    '}<Text color="clawd_body">{' ▀   ▀ ▀ '}</Text></Text>

      {/* 第8行：空行 */}
      <Text>{' '}</Text>

      {/* 第9行：底部分隔线 */}
      <Text>{SEP}</Text>
    </Box>
  );
}
