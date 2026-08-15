/**
 * AgentFrame Suite — meta-plugin that bundles the three AgentFrame plugins.
 *
 * Installing this package gives you all three at once:
 *   1. @agentframe/dsh-compaction     (semantic + physical compression)
 *   2. @agentframe/dsh-memory-director (LLM-driven cross-session memory)
 *   3. @agentframe/dsh-aura-scheduler  (proactive scheduling, value network)
 *
 * The actual services live in the three dependencies; this package only
 * provides a single install surface + a ctx.suite status aggregator.
 * @module @agentframe/dsh-agentframe-suite
 */
import { Context } from '@deepseek-ai/cordis'

export class AgentFrameSuiteService {
  static inject = ['aura', 'memory', 'compaction']

  readonly ctx: Context

  constructor(ctx: Context) {
    this.ctx = ctx
    ;(ctx as any).provide?.('suite')
    ctx.set('suite', this)
    ctx.logger.info('[suite] AgentFrame Suite loaded: memory + compaction + aura')
  }

  status(): Record<string, unknown> {
    const pick = (name: string) => {
      try { return (this.ctx as any).get(name)?.status?.() ?? 'available' } catch { return 'unavailable' }
    }
    return {
      compaction: pick('compaction'),
      memory: pick('memory'),
      aura: pick('aura'),
      version: '1.0.0',
    }
  }
}

export default AgentFrameSuiteService
