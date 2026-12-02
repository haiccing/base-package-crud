// The crud actions on an execution written here, the mrepo's real query
// behind exec.xpath: a flat topic laid (its variant, its type held), its
// files by path, its writes applied at once.
import test from 'brittle'
import { query } from 'mrepo-base-xpath'
import { typeOf, fullnameOf } from 'mycelium-avro'
import { create, read, remove } from '../index.js'

const NOTE = 'haiccing/test-notes/note'
const SCHEMA = { type: 'record', name: fullnameOf(NOTE), fields: [{ name: 'text', type: 'string' }, { name: 'state', type: 'string', default: 'new' }] }
const B = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v))
const abs = p => (p.startsWith('/') ? p : `/${p}`)
// An mrepo with one topic laid in main, notes: its folder, its variant a
// record type; the type held, none requested.
function execution () {
  const files = { '/main/notes/.keep': B(''), '/avro/variants/main/notes.json': B({ type: `${NOTE}/record` }) }
  const kind = p => (p in files ? 'blob' : Object.keys(files).some(f => f.startsWith(p + '/')) ? 'tree' : null)
  const requested = []
  const exec = {
    node: async u => (kind(abs(u)) ? { type: kind(abs(u)), p: abs(u) } : null),
    children: async n => (n.type === 'blob' ? null : [...new Set(Object.keys(files).filter(f => f.startsWith(n.p + '/')).map(f => f.slice(n.p.length + 1).split('/')[0]))].sort().map(name => [name, { type: kind(`${n.p}/${name}`), p: `${n.p}/${name}` }])),
    bytes: async n => files[n.p],
    log: function (level, event, data = {}) { (this.entries ??= []).push({ level, event, ...data }) },
    step: async function (event, data, fn) { const r = await fn(); (this.entries ??= []).push({ event, line: typeof data === 'function' ? data(r) : data }); return r },
    put: (path, bytes) => { files[abs(path)] = Buffer.from(bytes) },
    // exec.xpath as the execution gives it: logical unless said
    xpath: function (uri, opts = {}) { return query(this, uri, { mode: 'logical', ...opts }) },
    runtime: { types: { type: uri => { if (uri !== NOTE) throw new Error(`not held: ${uri}`); return typeOf(SCHEMA) } }, requestTypes: async uris => { requested.push(...uris); return [] } }
  }
  return { exec, files, requested }
}
const records = files => Object.keys(files).filter(f => /^\/main\/notes\/\d{13}\.json$/.test(f)).sort().map(f => JSON.parse(files[f].toString()))
const out = u => ['main', u]

test('create: a data change record added to the topic, where it is stored; the input resolved to its type, an extra dropped, a default given', async (t) => {
  const { exec, files, requested } = execution()
  const a = await create(exec, { uri: out('notes'), args: ['{"text":"buy milk","more":1}'] })
  const [rec] = records(files)
  t.alike([rec.topic, rec.headers.valueType, rec.value], ['/main/notes', NOTE, { text: 'buy milk', state: 'new' }], 'the record: its topic from the root, its type the variant\'s less /record, its value resolved')
  t.ok(`/main/notes/${String(rec.offset).padStart(13, '0')}.json` in files, 'in the topic\'s folder, under its offset (a flat topic)')
  t.alike(requested, [NOTE], 'its type requested where it is written (held: nothing fetched)')
  t.is(a.message, `Added to main/notes: notes/*[@offset=${rec.offset}], a ${NOTE}.`, 'said: where, its address, its type')
  t.alike(JSON.parse(JSON.stringify(a.attachments)), [{ name: `notes/*[@offset=${rec.offset}]`, type: NOTE, value: { text: 'buy milk', state: 'new' } }], 'its value attached, as stored')
  await create(exec, { uri: out('notes'), args: ['{"text":"buy milk","state":"done"}'] })
  t.is(records(files).length, 2, 'a repeat adds another: no update')
  t.is(await create(exec, { uri: out('elsewhere'), args: ['{"text":"x"}'] }), 'No topic at main/elsewhere: nothing added.', 'a URI that selects no topic: nothing added, said')
  t.is(records(files).length, 2, 'nothing written there')
})

test('read: what the URI selects, logically, the latest first; each record\'s data attached by its type; at an offset, from one on; as stored with --flags physical', async (t) => {
  const { exec } = execution()
  for (const text of ['one', 'two', 'three']) await create(exec, { uri: out('notes'), args: [JSON.stringify({ text })] })
  const all = await read(exec, { uri: out('notes/*') })
  t.alike(all.attachments.map(a => a.value.text), ['three', 'two', 'one'], 'every record, the latest first, its data')
  const offsets = all.attachments.map(a => Number(/@offset=(\d+)/.exec(a.name)[1]))
  t.is(all.message.split('\n')[0], '3 at main/notes/*:', 'said: how many, where')
  t.is(all.message.split('\n')[1], `notes/*[@offset=${offsets[0]}]: a ${NOTE}`, 'each by its address and its type')
  t.alike(all.attachments[0].type, NOTE, 'attached as its record\'s valueType')
  const one = await read(exec, { uri: out(`notes/*[@offset=${offsets[1]}]`) })
  t.alike(one.attachments.map(a => a.value.text), ['two'], 'at an offset: that record')
  const since = await read(exec, { uri: out(`notes/*[@offset>=${offsets[1]}]`) })
  t.alike(since.attachments.map(a => a.value.text), ['three', 'two'], 'a bound on @offset: from one on')
  const stored = await read(exec, { uri: out('notes/*'), flags: { physical: true } })
  t.alike(stored.attachments.map(a => a.name), [...offsets].reverse().map(o => `notes/${String(o).padStart(13, '0')}.json`), 'as stored: each file under its offset, in the tree\'s order')
  t.is(await read(exec, { uri: out('nothing/*') }), 'Nothing at main/nothing/*.', 'nothing there: said')
  t.is(await read(exec, { uri: out('notes') }), `1 at main/notes:\nnotes: no record to read (a node, ${NOTE}/record)`, 'the topic\'s own position: its folder resolved, no record to read')
})

test('delete: a tombstone added; read back, said as none, nothing attached; the topic and its history stay', async (t) => {
  const { exec, files } = execution()
  await create(exec, { uri: out('notes'), args: ['{"text":"one"}'] })
  const said = await remove(exec, { uri: out('notes') })
  const [, tomb] = records(files)
  t.alike([tomb.topic, tomb.headers.valueType, tomb.value], ['/main/notes', NOTE, null], 'a data change record with no value')
  t.is(said, `Deleted at main/notes: a tombstone added, notes/*[@offset=${tomb.offset}].`, 'said')
  const back = await read(exec, { uri: out(`notes/*[@offset=${tomb.offset}]`) })
  t.is(back, `1 at main/notes/*[@offset=${tomb.offset}]:\nnotes/*[@offset=${tomb.offset}]: none, deleted`, 'read back: none, in words')
  const all = await read(exec, { uri: out('notes/*') })
  t.alike([all.message.split('\n').length, all.attachments.map(a => a.value.text)], [3, ['one']], 'the history stays: the record before it read too')
})
