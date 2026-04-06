export type CachedMCState = Record<string, unknown>
export type CacheEditsBlock = Record<string, unknown>
export type PinnedCacheEdits = Record<string, unknown>
export function createCachedMCState(): CachedMCState { return {} }
export function resetCachedMCState(_state: CachedMCState): void {}
export function createCacheEditsBlock(_state: CachedMCState, _tools: unknown[]): CacheEditsBlock { return {} }
