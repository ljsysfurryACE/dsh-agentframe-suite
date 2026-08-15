/** Shared types between host and client for the AgentFrame Suite panel. */
export interface MemoryEntryView {
  text: string
  importance: number
  createdAt: number
  lastAccess: number
}

export interface CompactionStatView {
  compactionId: string
  at: number
  span: [number, number]
  kept: number
  dropped: number
}

export interface AuraStatView {
  heartbeatCount: number
  proactiveCount: number
  lastProactiveAt: number | null
  value: number
  inQuietHours: boolean
  inOffPeak: boolean
  sensors: Record<string, number>
}

export interface SuiteSnapshot {
  version: string
  memory: { entries: MemoryEntryView[]; total: number }
  compaction: { runs: CompactionStatView[]; total: number }
  aura: AuraStatView | null
  ts: number
}
