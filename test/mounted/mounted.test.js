// The package's protocol as it is mounted: its protocol.js, what a runtime
// loads through the dispatcher's /protocol entry (imported here directly:
// this test is itself run by the dispatcher), its config value by value,
// each action run on a minimal execution, in memory, the mrepo's real query
// behind its exec.xpath, a flat topic laid: what it reads and writes. No
// mrepo is built. Every action the config names must be run here: the
// last test fails when one was left out.
import test from '../../modules/node_modules/brittle/index.js'
import { query } from '../../modules/pear-full-square/mrepo-base-xpath/index.js'
import { typeOf, fullnameOf } from '../../modules/pear-full-square/mycelium-avro/index.js'
import * as mounted from '../../protocol.js'

const NOTE = 'haiccing/test-notes/note'
const SCHEMA = { type: 'record', name: fullnameOf(NOTE), fields: [{ name: 'text', type: 'string' }, { name: 'state', type: 'string', default: 'new' }] }
const B = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v))
const abs = p => (p.startsWith('/') ? p : `/${p}`)
// An execution as an action sees it: one topic laid in main, notes (its
// folder, its variant a record type), its type held; its files by path,
// its writes kept in order.
function execution () {
  const files = { '/main/.layer.json': B({}), '/main/notes/.keep': B(''), '/avro/variants/main/notes.json': B({ type: `${NOTE}/record` }) }
  const writes = []
  const kind = p => (p in files ? 'blob' : Object.keys(files).some(f => f.startsWith(p + '/')) ? 'tree' : null)
  const exec = {
    // the tree itself, for a query: a node its path here
    node: async u => (kind(abs(u)) ? { type: kind(abs(u)), p: abs(u) } : null),
    children: async n => (n.type === 'blob' ? null : [...new Set(Object.keys(files).filter(f => f.startsWith(n.p + '/')).map(f => f.slice(n.p.length + 1).split('/')[0]))].sort().map(name => [name, { type: kind(`${n.p}/${name}`), p: `${n.p}/${name}` }])),
    bytes: async n => files[n.p],
    // the rest of an execution context, standing in: the log (kept:
    // entries), a step run as it is
    log: function (level, event, data = {}) { (this.entries ??= []).push({ level, event, ...data }) },
    step: async function (event, data, fn) { const r = await fn(); (this.entries ??= []).push({ event, line: typeof data === 'function' ? data(r) : data }); return r },
    put: (path, bytes) => { writes.push(['put', abs(path), JSON.parse(bytes.toString())]); files[abs(path)] = Buffer.from(bytes) },
    // exec.xpath as the execution gives it: logical unless said
    xpath: function (uri, opts = {}) { return query(this, uri, { mode: 'logical', ...opts }) },
    runtime: { types: { type: uri => { if (uri !== NOTE) throw new Error(`not held: ${uri}`); return typeOf(SCHEMA) } }, requestTypes: async () => [] }
  }
  return { exec, writes, files }
}
const ran = new Set()
// an action that wrote into the execution's log as it ran: every one must
const logged = new Set()
const act = async (name, exec, form) => {
  ran.add(name)
  const before = exec.entries?.length ?? 0
  try { return await mounted.actions.crud[name](exec, form) } finally { if ((exec.entries?.length ?? 0) > before) logged.add(name) }
}
// a request's URI as the mrepo holds it for one from outside: the prefix
// main, then what was written
const at = u => ['main', u]

test('loaded as a runtime loads it: one protocol, crud, its config and its actions', (t) => {
  t.alike(Object.keys(mounted.protocols), ['crud'], 'the package provides the crud protocol, and no other')
  t.alike(Object.keys(mounted.actions), ['crud'])
  t.alike(Object.keys(mounted.actions.crud).sort(), Object.keys(mounted.protocols.crud.actions).sort(), 'a function for every action configured, and no other')
})

test('its config, value by value', (t) => {
  const cfg = mounted.protocols.crud
  t.is(cfg.package, 'haiccing/base-package-crud', 'the package that brings it')
  t.ok(cfg.description, 'its description')
  t.alike(Object.keys(cfg).sort(), ['actions', 'description', 'package'], 'nothing else: no default action, not behind a state')
  t.alike(Object.keys(cfg.actions).sort(), ['create', 'delete', 'read'], 'create, read and delete; no update')
  for (const [name, a] of Object.entries(cfg.actions)) {
    t.alike(a.uris, ['**'], `${name}: anywhere in main`)
    t.ok(a.description, `${name}: its description`)
    t.absent('states' in a, `${name}: no states: open whenever the protocol is active`)
  }
  t.alike([cfg.actions.create.target, cfg.actions.create.args], [true, ['value']], 'create: a topic needed, its value')
  t.alike([cfg.actions.delete.target, 'args' in cfg.actions.delete], [true, false], 'delete: a topic needed, nothing else')
  t.alike(Object.keys(cfg.actions.read).sort(), ['description', 'uris'], 'read: nothing else')
})

test('create, read, delete: a record added to the topic, its value resolved; read back, its data attached; a tombstone, read back as none', async (t) => {
  const { exec, writes } = execution()
  const made = await act('create', exec, { uri: at('notes'), args: ['{"text":"buy milk","more":1}'] })
  const [[op, path, rec]] = writes
  t.alike([op, path, rec.topic, rec.headers.valueType, rec.value], ['put', `/main/notes/${String(rec.offset).padStart(13, '0')}.json`, '/main/notes', NOTE, { text: 'buy milk', state: 'new' }], 'create: a data change record in the topic\'s folder under its offset, its value resolved to the topic\'s type')
  t.is(made.message, `Added to main/notes: notes/*[@offset=${rec.offset}], a ${NOTE}.`, 'said: where, its address, its type; its value attached')
  const read = await act('read', exec, { uri: at('notes/*') })
  t.alike([read.message, read.attachments.map(a => [a.name, a.type, a.value])], [`1 at main/notes/*:\nnotes/*[@offset=${rec.offset}]: a ${NOTE}`, [[`notes/*[@offset=${rec.offset}]`, NOTE, { text: 'buy milk', state: 'new' }]]], 'read: each record by its address, its data attached by its type')
  const said = await act('delete', exec, { uri: at('notes') })
  const [, , tomb] = writes[1]
  t.alike([said, tomb.value], [`Deleted at main/notes: a tombstone added, notes/*[@offset=${tomb.offset}].`, null], 'delete: a tombstone, a record with no value')
  t.is(await act('read', exec, { uri: at(`notes/*[@offset=${tomb.offset}]`) }), `1 at main/notes/*[@offset=${tomb.offset}]:\nnotes/*[@offset=${tomb.offset}]: none, deleted`, 'read back: none, in words, nothing attached')
  t.is(writes.length, 2, 'nothing else written; nothing removed')
})

test('every action the config names was run here', (t) => {
  t.alike([...ran].sort(), Object.keys(mounted.protocols.crud.actions).sort(), 'create, delete and read')
  t.alike([...logged].sort(), Object.keys(mounted.protocols.crud.actions).sort(), 'and each wrote into the request\'s log as it ran: an action that logs nothing fails this')
})
