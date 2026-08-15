export class AgentFrameSuiteService {
    static inject = ['aura', 'memory', 'compaction'];
    ctx;
    constructor(ctx) {
        this.ctx = ctx;
        ctx.provide?.('suite');
        ctx.set('suite', this);
        ctx.logger.info('[suite] AgentFrame Suite loaded: memory + compaction + aura');
    }
    status() {
        const pick = (name) => {
            try {
                return this.ctx.get(name)?.status?.() ?? 'available';
            }
            catch {
                return 'unavailable';
            }
        };
        return {
            compaction: pick('compaction'),
            memory: pick('memory'),
            aura: pick('aura'),
            version: '1.0.0',
        };
    }
}
export default AgentFrameSuiteService;
