/**
 * Host-half test for agentframe-suite: verify the RPC handler shape and
 * that it tolerates missing memory/aura/compaction services.
 * Run: node tests/host.test.mjs
 */
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)

// Minimal ctx with connection.rpc.handle capturing the handler.
function makeCtx(services = {}) {
  let captured = null
  const ctx = {
    connection: {
      rpc: {
        handle: (path, handler) => {
          captured = { path, handler }
          return () => {}
        },
      },
    },
    effect: (fn) => fn(),
    get: (name) => services[name],
    logger: { info: () => {}, warn: () => {} },
  }
  return { ctx, getCaptured: () => captured }
}

const { apply, name, inject } = await import('../lib/index.js')
const checks = []
const check = (label, cond) => {
  checks.push([label, cond])
  console.log(`${cond ? '✅' : '❌'} ${label}`)
}

check('插件名 agentframe-suite-host', name === 'agentframe-suite-host')
check('inject connection', Array.isArray(inject) && inject.includes('connection'))
check('apply 是函数', typeof apply === 'function')

// 1. 无任何服务 (容错)
{
  const { ctx, getCaptured } = makeCtx({})
  apply(ctx)
  const cap = getCaptured()
  check('RPC 路径 /agentframe-suite', cap?.path === '/agentframe-suite')
  const res = await cap.handler('', {})
  check('无服务时 ok=true 不崩', res?.ok === true)
  check('memory 空数组', Array.isArray(res?.data?.memory?.entries) && res.data.memory.entries.length === 0)
  check('aura 为 null', res?.data?.aura === null)
  check('version 存在', res?.data?.version === '1.0.0')
}

// 2. 有完整服务
{
  const services = {
    memory: {
      entries: [
        { text: '服务器 IP 是 98.142.241.130', importance: 0.9, createdAt: 1000, lastAccess: 2000 },
        { text: '今天天气不错', importance: 0.1, createdAt: 1000, lastAccess: 2000 },
      ],
    },
    compaction: {
      runs: [
        { compactionId: 'c1', at: 1000, start: 1, end: 7, kept: 5, dropped: 2 },
      ],
    },
    aura: {
      status: () => ({ heartbeatCount: 42, proactiveCount: 3, lastProactiveAt: 5000, sensorFires: { 'file:/tmp/x': 2 }, offPeak: true }),
    },
  }
  const { ctx, getCaptured } = makeCtx(services)
  apply(ctx)
  const cap = getCaptured()
  const res = await cap.handler('', {})
  check('memory 2 条', res?.data?.memory?.entries?.length === 2)
  check('memory 首条文本', res?.data?.memory?.entries?.[0]?.text?.includes('98.142.241.130'))
  check('compaction 1 次', res?.data?.compaction?.runs?.length === 1)
  check('aura 心跳 42', res?.data?.aura?.heartbeatCount === 42)
  check('aura 传感器', res?.data?.aura?.sensors?.['file:/tmp/x'] === 2)
  check('aura offPeak true', res?.data?.aura?.inOffPeak === true)
}

const failed = checks.filter(([, c]) => !c)
console.log(`\n${checks.length - failed.length}/${checks.length} 通过`)
if (failed.length) process.exit(1)
console.log('✅ HOST TEST PASSED')
