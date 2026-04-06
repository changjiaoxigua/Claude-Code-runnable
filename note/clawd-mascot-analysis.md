# Clawd 吉祥物完整分析文档

> 分析范围：外形定义、渲染原理、动画逻辑、出现位置、主题色系

---

## 1. 外形与绘制原理

### 1.1 字符集

Clawd 完全由 Unicode [Block Elements](https://en.wikipedia.org/wiki/Block_Elements) 绘制，不涉及图片或矢量图形。终端渲染时使用前景色（`clawd_body`）和背景色（`clawd_background`）两种主题色叠加呈现立体感。

核心字符：

| 字符 | Unicode | 视觉作用 |
|------|---------|---------|
| `█` | U+2588 | 实心块（身体填充） |
| `▛` | U+259B | 左上四分之三块（眼睛/曲线） |
| `▜` | U+259C | 右上四分之三块 |
| `▟` | U+259F | 右下四分之三块（look-left眼） |
| `▙` | U+2599 | 左下四分之三块（look-right眼） |
| `▝` | U+259D | 右上四分之一块（手臂） |
| `▗` | U+2597 | 右下四分之一块（arms-up） |
| `▖` | U+2596 | 左下四分之一块（arms-up） |
| `▘` | U+2598 | 左上四分之一块（脚） |
| `▀` | U+2580 | 上半块 |
| `▄` | U+2584 | 下半块 |

### 1.2 三行结构

标准渲染器（非 Apple Terminal）将 Clawd 分为 **3 行 × 9 列**：

```
行1：[r1L]  [r1E · 带背景色]  [r1R]      ← 头部/眼睛行
行2：[r2L]  [████████ · 带背景色]  [r2R]  ← 身体行
行3：  ▘▘ ▝▝                               ← 脚部（固定不变）
```

每行拆分为若干 `<Text>` 段，其中"带背景色"的段用 `backgroundColor="clawd_background"` 渲染，其余段仅有前景色。这样只需替换变化的段，React 缓存命中率更高。

### 1.3 四种姿态（POSES）

| 姿态键 | r1L | r1E（眼睛段） | r1R | r2L | r2R | 视觉效果 |
|--------|-----|--------------|-----|-----|-----|---------|
| `default` | ` ▐` | `▛███▜` | `▌` | `▝▜` | `▛▘` | 双臂平放，眼睛朝下 |
| `look-left` | ` ▐` | `▟███▟` | `▌` | `▝▜` | `▛▘` | 双眼向左 |
| `look-right` | ` ▐` | `▙███▙` | `▌` | `▝▜` | `▛▘` | 双眼向右 |
| `arms-up` | `▗▟` | `▛███▜` | `▙▖` | ` ▜` | `▛ ` | 双臂举起 |

**眼睛变化原理**：`▛/▜`（底部瞳孔）→ `▟/▟`（look-left）/ `▙/▙`（look-right），通过改变四分之三块的方向模拟视线移动。

**手臂变化原理**：行2的手臂段 `▝▜` / `▛▘` 在 `arms-up` 时移至行1成为 `▗▟` / `▙▖`（底部重心方块），同时行2用空格替代，使手臂"上移"一行。

### 1.4 Apple Terminal 特殊渲染

Apple Terminal 默认在字符间添加垂直间距，导致 Block Elements 产生缝隙。因此检测到 `env.terminal === 'Apple_Terminal'` 时，使用 `AppleTerminalClawd` 组件：

- 用 `backgroundColor="clawd_body"` 填充整块背景来绘制身体（绕过字符间距问题）
- 身体行改为 `{' '.repeat(7)}` 背景填充块
- 眼睛段改为 `APPLE_EYES` 字典，使用前景色与背景色互换的方式显示瞳孔

```
APPLE_EYES:
  default:     ' ▗   ▖ '
  look-left:   ' ▘   ▘ '
  look-right:  ' ▝   ▝ '
  arms-up:     ' ▗   ▖ '
```

---

## 2. 动画系统

### 2.1 启用条件

动画由 `isFullscreenEnvEnabled()` 控制，**默认不启用**。

```ts
// src/utils/env.ts
export function isFullscreenEnvEnabled(): boolean {
  return process.env.USER_TYPE === 'ant' ||
         process.env.CLAUDE_CODE_NO_FLICKER === '1'
}
```

- `USER_TYPE=ant`：Anthropic 内部员工模式（外部用户不可用）
- `CLAUDE_CODE_NO_FLICKER=1`：通过环境变量手动启用，适合本地开发测试

**未启用时**：渲染静态 `<Clawd pose="default" />`。

### 2.2 动画序列（AnimatedClawd）

文件：`src/components/LogoV2/AnimatedClawd.tsx`

#### JUMP_WAVE 序列（13帧 × 60ms = 780ms）

```
帧:  0         1         2         3         4         5         6
姿: default  arms-up  arms-up  default  look-left look-left look-right

帧:  7          8          9         10        11        12
姿: look-right default   default   default   default   default
```

视觉效果：跳跃 → 挥手 → 向左看 → 向右看 → 回到默认。

#### LOOK_AROUND 序列（11帧 × 60ms = 660ms）

```
帧:  0        1         2         3         4         5
姿: default  look-left look-left look-right look-right default

帧:  6        7         8         9         10
姿: default  look-left look-left default   default
```

视觉效果：环顾四周，重复左右扫视。

### 2.3 useClawdAnimation Hook

```ts
// 状态机
frameIndex = -1  → 静止（空闲状态，显示 default 姿态）
frameIndex >= 0  → 动画播放中（按帧序列索引姿态）
```

- 使用 60ms 定时器推进帧
- 动画结束后自动回到 `frameIndex = -1`
- `reducedMotion` 为 true 时跳过动画直接静止（可访问性支持）
- 动画序列由外部传入（`frames: ClawdPose[]`），Hook 本身不硬编码序列

---

## 3. 出现位置总览

Clawd 在以下 **6 个场景** 中出现：

| 场景 | 文件 | 组件 | 触发条件 |
|------|------|------|---------|
| 主 REPL 头部（紧凑） | `CondensedLogo.tsx` | `Clawd` 静态 | 日常启动（默认） |
| 主 REPL 头部（完整） | `LogoV2.tsx` | `AnimatedClawd` / `Clawd` | `hasReleaseNotes \|\| showOnboarding \|\| CLAUDE_CODE_FORCE_FULL_LOGO=1` |
| 欢迎界面 | `WelcomeV2.tsx` (原版) | 无 Clawd | 仅在 CLI util 和 Onboarding 中使用 |

> **注**：`WelcomeV2.tsx` 当前已被重写，原版包含 Clawd 引用；改写后版本不含 Clawd。

### 3.1 CondensedLogo（紧凑头部）

文件：`src/components/LogoV2/CondensedLogo.tsx`

- 始终使用静态 `<Clawd pose="default" />`，不依赖动画开关
- Clawd 位于左侧，品牌名 + 模型信息位于右侧
- **这是用户日常看到最频繁的 Clawd 位置**

### 3.2 LogoV2（完整欢迎布局）

文件：`src/components/LogoV2/LogoV2.tsx`

- 仅在满足以下任一条件时显示：
  1. 有新版本 Release Notes（`hasReleaseNotes = true`）
  2. 项目 Onboarding 流程未完成（`showOnboarding = true`）
  3. 环境变量 `CLAUDE_CODE_FORCE_FULL_LOGO=1`
- 根据 `isFullscreenEnvEnabled()` 决定渲染 `AnimatedClawd`（动画）或 `Clawd`（静态）
- 支持 `horizontal`（≥70列）和 `compact`（<70列）两种布局

```ts
// 测试完整布局的方式
CLAUDE_CODE_FORCE_FULL_LOGO=1 bun run dev
```

---

## 4. 主题色系

Clawd 的颜色完全由主题系统控制，共 6 套主题：

| 主题 | `clawd_body`（前景/轮廓） | `clawd_background`（填充色） |
|------|--------------------------|----------------------------|
| `dark` | `#CC785C`（橙棕） | `#3D2B1F`（深棕） |
| `light` | `#CC785C` | `#F5DDD1`（浅粉） |
| `dark-daltonism` | `#6B9FCC`（蓝） | `#1F2D3D`（深蓝） |
| `light-daltonism` | `#6B9FCC` | `#D1E5F5`（浅蓝） |
| `dark-high-contrast` | `#FFFFFF` | `#3D3D3D` |
| `light-high-contrast` | `#000000` | `#E0E0E0` |

默认主题（`dark`）下 Clawd 呈 **橙棕色身体 + 深棕背景**，即用户常见的橘色外观。

---

## 5. 相关文件索引

| 文件 | 职责 |
|------|------|
| `src/components/LogoV2/Clawd.tsx` | 静态 Clawd 组件，定义 POSES 和 APPLE_EYES |
| `src/components/LogoV2/AnimatedClawd.tsx` | 动画 Clawd，包含 JUMP_WAVE / LOOK_AROUND 序列和 useClawdAnimation hook |
| `src/components/LogoV2/CondensedLogo.tsx` | 日常紧凑头部，静态 Clawd |
| `src/components/LogoV2/LogoV2.tsx` | 完整欢迎布局，动态/静态 Clawd |
| `src/components/LogoV2/WelcomeV2.tsx` | 欢迎界面（已重写，不含 Clawd） |
| `src/utils/env.ts` | `isFullscreenEnvEnabled()` 动画开关实现 |
| `src/utils/logoV2Utils.ts` | 布局计算、`getLayoutMode()` 等工具函数 |

---

## 6. 修改指南（如需替换吉祥物）

### 方案 A：修改字符图案（最小改动）

只需编辑 `Clawd.tsx` 中的 `POSES` 对象，替换各行的 Unicode 字符。注意：

1. **保持列宽为 9 列**，否则与 CondensedLogo 的布局对齐会出错
2. `r1E` 和 body 行中间段必须使用 `backgroundColor="clawd_background"` 确保背景填充正确
3. `APPLE_EYES` 也需同步更新，否则 Apple Terminal 用户看到的是旧图案
4. 修改 `POSES` 的同时检查 `AnimatedClawd.tsx` 中的动画帧序列是否仍合理

### 方案 B：完全替换为自定义组件

在 `CondensedLogo.tsx` 和 `LogoV2.tsx` 中将 `<Clawd />` / `<AnimatedClawd />` 替换为自定义组件即可。无需修改 `Clawd.tsx`（可保留备用）。

### 当前状态

- `src/components/LogoV2/Clawd.tsx.bak` — 原始版本备份
- 当前 `Clawd.tsx` 保持原版 Clawd 图案，**未做修改**
- 吉祥物替换已推迟，待新图案设计完成后再实施
