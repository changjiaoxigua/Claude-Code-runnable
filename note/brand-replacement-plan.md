# Claude Code 品牌定制化方案

> 本文档用于将 Claude Code 源码中的 Claude/Anthropic 品牌信息彻底抹除，替换为自定义品牌。

---

## 一、当前状态

### 已完成的品牌定制

| 文件                                      | 位置      | 已修改内容                                        |
| ----------------------------------------- | --------- | ------------------------------------------------- |
| `package.json`                            | L1-5      | `name: "ywcoder"`, `bin: "ywcoder"`, 描述改为中文 |
| `src/components/LogoV2/LogoV2.tsx`        | L251-252  | 标题改为 `YW Code` + `数据中心·运维支持部 出品`   |
| `src/components/LogoV2/CondensedLogo.tsx` | L91, L143 | 同上                                              |
| `src/components/LogoV2/WelcomeV2.tsx`     | L12       | 欢迎语改为 `YW AI 助手`                           |
| `src/projectOnboardingState.ts`           | L34-36    | 提示文字改为 `YW Coder`                           |

---

## 二、仍需修改的文件清单

### P0 — 核心文件（影响用户体验）

#### 1. `src/commands/init.ts` — /init 命令

**文件路径**: `src/commands/init.ts`

**问题描述**: 用户运行 `/init` 时生成 **CLAUDE.md** 文件的 prompt，包含大量 Claude 品牌信息。

**需修改内容**:

| 行号      | 当前内容                                                      | 需改为                                                          |
| --------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| L6-23     | `OLD_INIT_PROMPT` 整个字符串                                  | 替换所有 `CLAUDE.md` → `PROJECT.md`，`Claude Code` → 你的品牌名 |
| L28-179   | `NEW_INIT_PROMPT` 整个字符串                                  | 同上，约 50+ 处替换                                             |
| L23, L28  | `# CLAUDE.md` 文件头模板                                      | `# PROJECT.md` + 你的品牌说明                                   |
| L25, L128 | `This file provides guidance to Claude Code (claude.ai/code)` | 改为你的产品名和 URL                                            |
| L181+     | command description                                           | 改为你的描述                                                    |

**关键替换**:

- `CLAUDE.md` → `PROJECT.md` (或你的文件名)
- `CLAUDE.local.md` → `PROJECT.local.md`
- `Claude Code (claude.ai/code)` → `你的品牌名 (你的URL)`
- `.claude/rules/` → `.your-brand/rules/`
- `.claude/skills/` → `.your-brand/skills/`
- `claude.ai` → `your-domain.com`

---

#### 2. `src/projectOnboardingState.ts` — 项目引导检测

**文件路径**: `src/projectOnboardingState.ts`

**问题描述**: 检测 `CLAUDE.md` 文件存在性的逻辑。

**需修改内容**:

| 行号   | 当前内容                      | 需改为                         |
| ------ | ----------------------------- | ------------------------------ |
| L20-21 | `join(getCwd(), 'CLAUDE.md')` | `join(getCwd(), 'PROJECT.md')` |
| L34    | `key: 'claudemd'`             | `key: 'projectmd'`             |
| L35-36 | 提示文字 `CLAUDE.md`          | 改为新文件名                   |

---

#### 3. `src/utils/claudemd.ts` — CLAUDE.md 加载逻辑

**文件路径**: `src/utils/claudemd.ts`

**问题描述**: 整个文件的文件名和内部逻辑都基于 `CLAUDE.md`。

**需修改内容**:

1. **重命名文件** → `projectmd.ts` 或 `instructionFile.ts`
2. 修改所有引用该文件的地方（约 15+ 处）
3. 修改文件搜索路径逻辑
4. 修改 `MAX_MEMORY_CHARACTER_COUNT` 等常量名称

**涉及文件**:

- `src/utils/status.tsx`
- `src/utils/statusNoticeDefinitions.tsx`
- `src/utils/sessionRestore.ts`
- `src/utils/doctorContextWarnings.ts`
- `src/utils/permissions/yoloClassifier.ts`
- `src/utils/hooks/hooksConfigManager.ts`
- `src/utils/memoryFileDetection.ts`
- `src/utils/frontmatterParser.ts`
- `src/utils/fileStateCache.ts`
- `src/utils/log.ts`
- `src/utils/hooks.ts`

---

#### 4. 环境变量前缀 `CLAUDE_CODE_`

分布在 **30+ 个文件**中，需要统一替换为新前缀（如 `YWCODER_` 或 `YOUR_BRAND_`）。

**环境变量清单**:

| 环境变量                                         | 用途                |
| ------------------------------------------------ | ------------------- |
| `CLAUDE_CODE_SIMPLE`                             | 简易模式开关        |
| `CLAUDE_CODE_REMOTE`                             | 远程模式            |
| `CLAUDE_CODE_EXIT_AFTER_FIRST_RENDER`            | 单次渲染退出        |
| `CLAUDE_CODE_ENTRYPOINT`                         | 入口点类型          |
| `CLAUDE_CODE_SESSION_ACCESS_TOKEN`               | 会话令牌            |
| `CLAUDE_CODE_DISABLE_*`                          | 各种禁用开关        |
| `CLAUDE_CODE_TMUX_SESSION`                       | tmux 会话           |
| `CLAUDE_CODE_TMUX_PREFIX_CONFLICTS`              | tmux 前缀冲突       |
| `CLAUDE_CODE_TMUX_PREFIX`                        | tmux 前缀键         |
| `CLAUDE_CODE_NEW_INIT`                           | 新版 init 开关      |
| `CLAUDE_CODE_CLIENT_CERT`                        | 客户端证书          |
| `CLAUDE_CODE_ACTION`                             | GitHub Action 模式  |
| `CLAUDE_CODE_QUESTION_PREVIEW_FORMAT`            | 问题预览格式        |
| `CLAUDE_CODE_ENVIRONMENT_KIND`                   | 环境类型            |
| `CLAUDE_CODE_TERMINAL_TITLE`                     | 终端标题            |
| `CLAUDE_CODE_GIT_BASH_PATH`                      | Git Bash 路径       |
| `CLAUDE_CODE_WEBSOCKET_AUTH_FILE_DESCRIPTOR`     | WebSocket 认证      |
| `CLAUDE_CODE_USE_BEDROCK`                        | Bedrock 模式        |
| `CLAUDE_CODE_USE_VERTEX`                         | Vertex 模式         |
| `CLAUDE_CODE_SKIP_BEDROCK_AUTH`                  | 跳过 Bedrock 认证   |
| `CLAUDE_CODE_SKIP_VERTEX_AUTH`                   | 跳过 Vertex 认证    |
| `CLAUDE_CODE_ABLATION_BASELINE`                  | A/B 测试基线        |
| `CLAUDE_CODE_AUTO_MEMORY`                        | 自动记忆            |
| `CLAUDE_CODE_BACKGROUND_TASKS`                   | 后台任务            |
| `CLAUDE_CODE_DISABLE_CLAUDE_MDS`                 | 禁用 CLAUDE.md 加载 |
| `CLAUDE_CODE_MCP_DEBUG`                          | MCP 调试模式        |
| `CLAUDE_CODE_VERBOSE`                            | 详细输出            |
| `CLAUDE_CODE_DEBUG_TO_STDERR`                    | 调试输出到 stderr   |
| `CLAUDE_CODE_DEBUG_FILE`                         | 调试日志文件        |
| `CLAUDE_CODE_PRINT`                              | 打印模式            |
| `CLAUDE_CODE_BARE`                               | 最小模式            |
| `CLAUDE_CODE_INIT`                               | 初始化模式          |
| `CLAUDE_CODE_INIT_ONLY`                          | 仅初始化            |
| `CLAUDE_CODE_MAINTENANCE`                        | 维护模式            |
| `CLAUDE_CODE_OUTPUT_FORMAT`                      | 输出格式            |
| `CLAUDE_CODE_JSON_SCHEMA`                        | JSON Schema         |
| `CLAUDE_CODE_INCLUDE_HOOK_EVENTS`                | 包含 Hook 事件      |
| `CLAUDE_CODE_INCLUDE_PARTIAL_MESSAGES`           | 包含部分消息        |
| `CLAUDE_CODE_INPUT_FORMAT`                       | 输入格式            |
| `CLAUDE_CODE_DANGEROUSLY_SKIP_PERMISSIONS`       | 跳过权限检查        |
| `CLAUDE_CODE_ALLOW_DANGEROUSLY_SKIP_PERMISSIONS` | 允许跳过权限        |
| `CLAUDE_CODE_THINKING`                           | 思考模式            |
| `CLAUDE_CODE_MAX_THINKING_TOKENS`                | 最大思考 Token 数   |
| `CLAUDE_CODE_MAX_TURNS`                          | 最大轮次            |
| `CLAUDE_CODE_MAX_BUDGET_USD`                     | 最大预算            |
| `CLAUDE_CODE_BUDGET`\*                           | 预算配置            |
| `CLAUDE_CODE_MODEL`                              | 模型配置            |
| `CLAUDE_CODE_EMBEDDING_MODEL`                    | 嵌入模型            |
| `CLAUDE_CODE_SYSTEM_PROMPT`                      | 系统提示词          |
| `CLAUDE_CODE_PRIVACY_MODE`                       | 隐私模式            |

**建议统一改为**: `YWCODER_` 或 `YOUR_BRAND_`

---

### P1 — 高优先级

#### 5. URL 和域名引用

| 文件                                          | 行号      | 当前内容                                         | 建议改为         |
| --------------------------------------------- | --------- | ------------------------------------------------ | ---------------- |
| `src/utils/teleport/gitBundle.ts`             | 143       | `https://claude.ai/code`                         | 你的域名或移除   |
| `src/utils/teleport.tsx`                      | 1013      | `https://claude.ai/code`                         | 同上             |
| `src/utils/preflightChecks.tsx`               | 130       | `https://code.claude.com/docs/en/network-config` | 你的文档地址     |
| `src/utils/plugins/officialMarketplaceGcs.ts` | 29, 161   | `downloads.claude.ai`                            | 你的 CDN         |
| `src/utils/telemetry/bigqueryExporter.ts`     | 47        | `api.anthropic.com/api/claude_code/metrics`      | 你的遥测端点     |
| `src/main.tsx`                                | 4320-4331 | `claude up` 命令, `claude.ai/code`               | 你的命令名和 URL |

---

#### 6. `~/.claude/` 目录结构

用户主目录下的配置文件和目录都需要重命名。

**当前结构**:

```
~/.claude/
├── settings.json          # 全局设置
├── settings.local.json    # 本地设置
├── projects/              # 项目配置
├── sessions/              # 会话记录
├── worktrees/             # Worktree 配置
├── rules/                 # 规则文件
├── skills/                # 技能目录
└── credentials           # 凭证存储
```

**建议改为**: `~/.ywcoder/` 或 `~/.your-brand/`

**涉及文件**:

- `src/utils/worktree.ts` — 大量 `.claude/worktrees/` 路径
- `src/utils/settings/types.ts` — 设置文件路径
- `src/utils/hooks/hooksConfigManager.ts` — hooks 配置路径

---

#### 7. User-Agent 和标识

| 文件                     | 行号     | 当前内容                 | 改为                 |
| ------------------------ | -------- | ------------------------ | -------------------- |
| `src/utils/userAgent.ts` | 9        | `claude-code/${VERSION}` | `ywcoder/${VERSION}` |
| `src/utils/user.ts`      | 155, 175 | `@anthropic.com`         | `@your-domain.com`   |

---

### P2 — 中优先级

#### 8. OAuth/认证相关

| 文件                            | 需修改内容                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `src/utils/auth.ts`             | `isClaudeAISubscriber()`, `getClaudeAIOAuthTokens()` 函数名改为 `isYourBrandSubscriber()` |
| `src/voice/voiceModeEnabled.ts` | `getClaudeAIOAuthTokens()`, claude.ai 引用                                                |
| `src/constants/oauth.ts`        | OAuth URLs (oauth.anthropic.com) 改为你的域名                                             |
| `src/services/oauth/`           | 目录下的 OAuth URLs                                                                       |

---

#### 9. 错误提示和帮助信息

| 文件                             | 搜索关键词                     | 说明               |
| -------------------------------- | ------------------------------ | ------------------ |
| `src/constants/messages.ts`      | `Claude`, `anthropic`          | 错误消息中的品牌名 |
| `src/utils/errors.ts`            | `Claude`                       | 错误提示           |
| `src/utils/windowsPaths.ts`      | `Claude Code was unable to...` | Windows 错误提示   |
| `src/utils/words.ts`             | `Claude-flavored words`        | 词汇表注释         |
| `src/commands/help/help.tsx`     | `Claude`                       | 帮助文档           |
| `src/commands/logout/logout.tsx` | `logo` 相关                    | 登出页面           |

---

#### 10. 主题颜色 `color("claude", ...)`

| 文件                                      | 行号                         | 当前内容                                       |
| ----------------------------------------- | ---------------------------- | ---------------------------------------------- |
| `src/components/LogoV2/LogoV2.tsx`        | 251, 252, 329, 345, 415, 465 | `borderColor="claude"`, `color("claude", ...)` |
| `src/components/LogoV2/feedConfigs.tsx`   | 83                           | `color="claude"`                               |
| `src/components/LogoV2/CondensedLogo.tsx` | 多个位置                     | 同上                                           |

**解决方案**:

1. 在 theme 配置中添加新颜色名称（如 `yw`）
2. 或直接替换所有 `claude` 为新颜色名

---

### P3 — 低优先级

#### 11. 依赖包名（可选）

```json
"@anthropic-ai/claude-agent-sdk"
"@anthropic-ai/mcpb"
"@anthropic-ai/sandbox-runtime"
"@anthropic-ai/sdk"
```

这些是 npm 包名，**不影响用户可见的品牌**，但如果想彻底干净可以 fork 后改名发布。

---

## 三、完整修改文件清单

### 需要修改的文件（按优先级排序）

#### P0 - 核心（必须修改）

1. `src/commands/init.ts` — /init 命令生成文件
2. `src/projectOnboardingState.ts` — 项目引导检测
3. `src/utils/claudemd.ts` — 需要重命名并修改
4. `src/utils/claudemd.js` — 同上（若有）
5. `src/main.tsx` — 大量 CLAUDE*CODE*\* 环境变量引用
6. `src/entrypoints/cli.tsx` — CLI 入口，环境变量

#### P1 - 高优先级

7. `src/utils/teleport/gitBundle.ts` — URL 引用
8. `src/utils/teleport.tsx` — URL 引用
9. `src/utils/preflightChecks.tsx` — 错误提示 URL
10. `src/utils/plugins/officialMarketplaceGcs.ts` — CDN URL
11. `src/utils/telemetry/bigqueryExporter.ts` — API 端点
12. `src/utils/userAgent.ts` — User-Agent
13. `src/utils/user.ts` — anthropic.com 邮箱
14. `src/utils/worktree.ts` — .claude 路径
15. `src/utils/settings/types.ts` — 设置路径
16. `src/utils/hooks/hooksConfigManager.ts` — Hook 配置路径

#### P2 - 中优先级

17. `src/utils/auth.ts` — 认证函数名
18. `src/voice/voiceModeEnabled.ts` — OAuth 引用
19. `src/constants/oauth.ts` — OAuth URLs
20. `src/services/oauth/` — 整个目录
21. `src/constants/messages.ts` — 错误消息
22. `src/utils/errors.ts` — 错误提示
23. `src/utils/windowsPaths.ts` — Windows 错误
24. `src/utils/words.ts` — 注释
25. `src/commands/help/help.tsx` — 帮助文档
26. `src/commands/logout/logout.tsx` — 登出页面
27. `src/components/LogoV2/feedConfigs.tsx` — 颜色引用

#### P3 - 低优先级

28. `package.json` — 依赖包名（可选）
29. `src/utils/theme.ts` — 主题配置（若有）

---

## 四、修改优先级总结

| 优先级 | 类别                     | 工作量 | 影响范围     |
| ------ | ------------------------ | ------ | ------------ |
| **P0** | `/init` 命令 & CLAUDE.md | 大     | 用户首次体验 |
| **P0** | `claudemd.ts` 加载逻辑   | 大     | 核心功能     |
| **P0** | 环境变量前缀             | 大     | 全局         |
| **P1** | `~/.claude/` 目录        | 中     | 用户数据     |
| **P1** | URL/域名                 | 小     | 网络请求     |
| **P1** | User-Agent               | 小     | HTTP 头      |
| **P2** | OAuth/认证函数名         | 中     | 登录流程     |
| **P2** | 错误提示/帮助            | 中     | 用户体验     |
| **P2** | 主题颜色                 | 小     | 视觉         |
| **P3** | npm 依赖包名             | 小     | 仅源码可见   |

---

## 五、预估工作量

- **总计修改文件数**: 40-60 个文件
- **P0 核心文件**: 6 个（必须修改才能运行）
- **P1 高优先级**: 10 个（影响用户体验）
- **P2 中优先级**: 15+ 个（细节打磨）
- **P3 低优先级**: 5+ 个（可选）

---

## 六、不需要改的地方

- **API 逻辑** — 调用的是 Anthropic API，只要保留 API Key 配置即可正常工作
- **核心功能代码** — 命令处理、任务执行等与品牌无关
- **`src/buddy/`** — Buddy 吉祥物系统（编译时启用）
- **MCP 协议实现** — Model Context Protocol 标准实现

---

## 七、验证清单

完成品牌定制后，请验证以下内容：

- [ ] 启动命令已改为新名称（如 `ywcoder`）
- [ ] `/init` 命令生成新文件名（如 `PROJECT.md`）
- [ ] 生成的文件中无 Claude/Anthropic 品牌信息
- [ ] 终端欢迎画面显示新品牌名称
- [ ] 帮助信息无 Claude 引用
- [ ] 错误提示无 Claude 引用
- [ ] User-Agent 已更新
- [ ] `~/.claude/` 目录已重命名或配置已更新
- [ ] 打包后二进制文件正常运行
- [ ] API 连接正常工作
