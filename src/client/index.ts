/**
 * AgentFrame Suite — Client half (web bundle entry).
 *
 * Registers a "Suite" tab in the conversation view ring
 * (`conversation.view` slot) and renders the AgentFrame control panel:
 *   🧠 Memory   — entries from MemoryDirector (text + importance)
 *   📦 Compaction — recent runs (kept vs dropped)
 *   💓 Aura     — live value-network stats + sensor fires
 *
 * Data is served by the Host half over RPC `/agentframe-suite`.
 *
 * @module @agentframe/dsh-agentframe-suite/client
 */

import type { SuiteSnapshot, MemoryEntryView, CompactionStatView, AuraStatView } from '../shared/types'
import { React, h } from './react'

const DICT_ZH = {
  'suite.tab': 'AgentFrame',
  'suite.memory': '🧠 记忆',
  'suite.compaction': '📦 压缩',
  'suite.aura': '💓 心跳',
  'suite.total': '共 {n} 条',
  'suite.runs': '共 {n} 次',
  'suite.empty': '暂无数据',
  'suite.value': '价值 V',
  'suite.heartbeat': '心跳',
  'suite.proactive': '主动',
  'suite.quiet': '静默中',
  'suite.offpeak': '低谷价',
  'suite.sensors': '传感器',
  'suite.importance': '重要度',
  'suite.kept': '保留',
  'suite.dropped': '剔除',
  'suite.loading': '加载中…',
  'suite.error': '加载失败',
}
const DICT_EN = {
  'suite.tab': 'AgentFrame',
  'suite.memory': 'Memory',
  'suite.compaction': 'Compaction',
  'suite.aura': 'Heartbeat',
  'suite.total': '{n} entries',
  'suite.runs': '{n} runs',
  'suite.empty': 'No data',
  'suite.value': 'Value V',
  'suite.heartbeat': 'Heartbeats',
  'suite.proactive': 'Proactive',
  'suite.quiet': 'Quiet hrs',
  'suite.offpeak': 'Off-peak',
  'suite.sensors': 'Sensors',
  'suite.importance': 'Importance',
  'suite.kept': 'Kept',
  'suite.dropped': 'Dropped',
  'suite.loading': 'Loading…',
  'suite.error': 'Failed to load',
}

const STYLES = `
[data-suite-panel] { font-size: 13px; line-height: 1.6; padding: 8px 4px; }
[data-suite-panel] h3 { margin: 12px 0 6px; font-size: 13px; opacity: .85; border-bottom: 1px solid rgba(127,127,127,.25); padding-bottom: 4px; }
[data-suite-panel] .suite-row { display: flex; align-items: center; gap: 8px; padding: 4px 0; border-bottom: 1px dashed rgba(127,127,127,.12); }
[data-suite-panel] .suite-row .suite-text { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-suite-panel] .suite-bar { height: 4px; border-radius: 2px; background: rgba(127,127,127,.2); overflow: hidden; margin-top: 2px; }
[data-suite-panel] .suite-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #ff9f43, #ff7f2a); }
[data-suite-panel] .suite-badge { font-size: 11px; padding: 1px 8px; border-radius: 10px; background: rgba(255,159,67,.15); color: #ff9f43; white-space: nowrap; }
[data-suite-panel] .suite-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
[data-suite-panel] .suite-card { border: 1px solid rgba(127,127,127,.2); border-radius: 8px; padding: 8px 10px; }
[data-suite-panel] .suite-num { font-size: 18px; font-weight: 700; }
[data-suite-panel] .suite-label { font-size: 11px; opacity: .65; }
[data-suite-panel] .suite-dim { opacity: .55; font-size: 11px; }
`

function apply(ctx: any): void {
  // Bilingual dictionary.
  ctx.effect(() => ctx.locale.register('agentframe-suite', { zh: DICT_ZH, en: DICT_EN }), 'agentframe-suite: dict')
  const t = ctx.locale.bind('agentframe-suite')

  // Theme-native styles (claimed/removed on unload via data-plugin).
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.setAttribute('data-plugin', 'agentframe-suite')
    tag.textContent = STYLES
    document.head.appendChild(tag)
    return () => { if (tag.parentNode) tag.parentNode.removeChild(tag) }
  }, 'agentframe-suite: styles')

  const Panel = makePanel(ctx, t)

  ctx.slots.inject('conversation.view', () =>
    ctx.slots.register(
      // order 30 renders right of Chat(0), Trajectory(10), Context(20).
      { name: 'conversation.view', id: 'agentframe-suite', order: 30, label: () => t('suite.tab') },
      (props: unknown) => h(Panel, props),
    ),
  )
}

function makePanel(ctx: any, t: (k: string, vars?: Record<string, unknown>) => string) {
  return function SuitePanel(): ReturnType<typeof h> {
    const [snap, setSnap] = React.useState<SuiteSnapshot | null>(null)
    const [err, setErr] = React.useState<string | null>(null)

    React.useEffect(() => {
      let alive = true
      const load = () => {
        ctx.connection
          .request('/agentframe-suite', {})
          .then((r: any) => { if (alive && r?.ok) setSnap(r.data) })
          .catch((e: any) => { if (alive) setErr(String(e)) })
      }
      load()
      const iv = setInterval(load, 5000) // refresh every 5s
      return () => { alive = false; clearInterval(iv) }
    }, [])

    if (err) return h('div', { 'data-suite-panel': true }, t('suite.error'))
    if (!snap) return h('div', { 'data-suite-panel': true }, t('suite.loading'))

    return h('div', { 'data-suite-panel': true },
      h(MemorySection, { entries: snap.memory.entries, total: snap.memory.total, t }),
      h(CompactionSection, { runs: snap.compaction.runs, total: snap.compaction.runs.length, t }),
      h(AuraSection, { aura: snap.aura, t }),
    )
  }
}

function MemorySection(props: { entries: MemoryEntryView[]; total: number; t: any }) {
  const { entries, total, t } = props
  return h('div', null,
    h('h3', null, `${t('suite.memory')} · ${t('suite.total', { n: total })}`),
    entries.length === 0
      ? h('div', { className: 'suite-dim' }, t('suite.empty'))
      : entries.slice(0, 12).map((e) =>
          h('div', { key: e.text.slice(0, 32) + e.createdAt, className: 'suite-row' },
            h('span', { className: 'suite-text', title: e.text }, e.text),
            h('span', { className: 'suite-badge' }, `${t('suite.importance')} ${e.importance.toFixed(2)}`),
          ),
        ),
  )
}

function CompactionSection(props: { runs: CompactionStatView[]; total: number; t: any }) {
  const { runs, total, t } = props
  const kept = runs.reduce((a, r) => a + r.kept, 0)
  const dropped = runs.reduce((a, r) => a + r.dropped, 0)
  const ratio = kept + dropped > 0 ? kept / (kept + dropped) : 0
  return h('div', null,
    h('h3', null, `${t('suite.compaction')} · ${t('suite.runs', { n: total })}`),
    runs.length === 0
      ? h('div', { className: 'suite-dim' }, t('suite.empty'))
      : h('div', null,
          h('div', { className: 'suite-bar' }, h('i', { style: { width: `${ratio * 100}%` } })),
          h('div', { className: 'suite-dim' }, `${t('suite.kept')} ${kept} / ${t('suite.dropped')} ${dropped}`),
        ),
  )
}

function AuraSection(props: { aura: AuraStatView | null; t: any }) {
  const { aura, t } = props
  if (!aura) return h('div', null, h('h3', null, t('suite.aura')), h('div', { className: 'suite-dim' }, t('suite.empty')))
  return h('div', null,
    h('h3', null, t('suite.aura')),
    h('div', { className: 'suite-grid' },
      h('div', { className: 'suite-card' },
        h('div', { className: 'suite-num' }, aura.value.toFixed(2)),
        h('div', { className: 'suite-label' }, t('suite.value')),
      ),
      h('div', { className: 'suite-card' },
        h('div', { className: 'suite-num' }, String(aura.heartbeatCount)),
        h('div', { className: 'suite-label' }, t('suite.heartbeat')),
      ),
      h('div', { className: 'suite-card' },
        h('div', { className: 'suite-num' }, String(aura.proactiveCount)),
        h('div', { className: 'suite-label' }, t('suite.proactive')),
      ),
      aura.inQuietHours
        ? h('div', { className: 'suite-card' }, h('div', { className: 'suite-num' }, '🌙'), h('div', { className: 'suite-label' }, t('suite.quiet')))
        : null,
      aura.inOffPeak
        ? h('div', { className: 'suite-card' }, h('div', { className: 'suite-num' }, '💰'), h('div', { className: 'suite-label' }, t('suite.offpeak')))
        : null,
    ),
    Object.keys(aura.sensors).length > 0
      ? h('div', null,
          h('h3', null, t('suite.sensors')),
          Object.entries(aura.sensors).map(([k, v]) =>
            h('div', { key: k, className: 'suite-row' },
              h('span', { className: 'suite-text' }, k),
              h('span', { className: 'suite-badge' }, `${v}×`),
            ),
          ),
        )
      : null,
  )
}

module.exports = {
  name: 'agentframe-suite-client',
  inject: ['slots', 'locale', 'connection', 'effect', 'request'],
  apply,
}
