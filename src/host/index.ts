/**
 * AgentFrame Suite — Host half.
 *
 * A plain Cordis plugin that serves suite status over the generic Connection
 * RPC channel `/agentframe-suite` for the client (web) half to render:
 *   - memory: entries from ctx.memory (MemoryDirector)
 *   - compaction: run history from ctx.compaction
 *   - aura: live value-network stats from ctx.aura
 *
 * @module @agentframe/dsh-agentframe-suite/host
 */
import type { Context } from '@deepseek-ai/cordis'
import type { SuiteSnapshot } from '../shared/types'

export const name = 'agentframe-suite-host'

export const inject = ['connection']

export function apply(ctx: Context): void {
  ctx.effect(() => {
    return ctx.connection.rpc.handle(
      '/agentframe-suite',
      async (endpoint: string, payload: unknown): Promise<{ ok: boolean; data?: SuiteSnapshot; error?: string }> => {
        try {
          const snapshot: SuiteSnapshot = {
            version: '1.0.0',
            memory: readMemory(ctx),
            compaction: readCompaction(ctx),
            aura: readAura(ctx),
            ts: Date.now(),
          }
          return { ok: true, data: snapshot }
        } catch (e) {
          return { ok: false, error: String(e) }
        }
      },
    )
  })
}

function readMemory(ctx: Context): SuiteSnapshot['memory'] {
  try {
    const mem = (ctx as any).get?.('memory') as
        | { list?: (opts?: unknown) => Promise<unknown> | unknown; all?: () => unknown[]; entries?: unknown[] }
      | undefined
    if (!mem) return { entries: [], total: 0 }
    // MemoryDirector exposes entries; tolerate shape differences.
      const entries = (typeof mem.all === 'function' ? mem.all() : (mem.entries ?? [])) as any[]
    const view = entries.slice(-50).map((e) => ({
      text: String(e?.text ?? e?.content ?? ''),
      importance: Number(e?.importance ?? 0.5),
      createdAt: Number(e?.createdAt ?? 0),
      lastAccess: Number(e?.lastAccess ?? 0),
    }))
    return { entries: view, total: entries.length }
  } catch {
    return { entries: [], total: 0 }
  }
}

function readCompaction(ctx: Context): SuiteSnapshot['compaction'] {
  try {
    const comp = (ctx as any).get?.('compaction') as { runs?: unknown[] } | undefined
    const runs = (comp?.runs ?? []) as any[]
    const view = runs.slice(-30).map((r) => ({
      compactionId: String(r?.compactionId ?? ''),
      at: Number(r?.at ?? 0),
      span: [Number(r?.start ?? 0), Number(r?.end ?? 0)] as [number, number],
      kept: Number(r?.kept ?? 0),
      dropped: Number(r?.dropped ?? 0),
    }))
    return { runs: view, total: runs.length }
  } catch {
    return { runs: [], total: 0 }
  }
}

function readAura(ctx: Context): SuiteSnapshot['aura'] {
  try {
    const aura = (ctx as any).get?.('aura') as
      | { status?: () => Record<string, unknown> }
      | undefined
    if (!aura?.status) return null
    const s = aura.status() as Record<string, any>
    return {
      heartbeatCount: Number(s.heartbeatCount ?? 0),
      proactiveCount: Number(s.proactiveCount ?? 0),
      lastProactiveAt: s.lastProactiveAt ? Number(s.lastProactiveAt) : null,
      value: Number(s.lastValue ?? 0),
      inQuietHours: Boolean(s.inQuietHours ?? false),
      inOffPeak: Boolean(s.offPeak ?? false),
      sensors: Object.fromEntries(Object.entries(s.sensorFires ?? {}).map(([k, v]) => [k, Number(v)])),
    }
  } catch {
    return null
  }
}
