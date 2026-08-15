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
import { Context } from '@deepseek-ai/cordis';
export declare class AgentFrameSuiteService {
    static inject: string[];
    readonly ctx: Context;
    constructor(ctx: Context);
    status(): Record<string, unknown>;
}
export default AgentFrameSuiteService;
