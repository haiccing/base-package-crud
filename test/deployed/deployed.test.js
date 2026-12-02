// The crud protocol where it runs: an install of the test's own, floating,
// away from any platform there is. A work folder in the temporary folder; a
// fixture package (haiccing/test-notes) in a second sources folder, its list
// crud's with itself last, crud's runtime config its own, one topic laid
// (main/notes, its variant a record type) and its type; the boot run from
// both sources, the fixture deployed as a child by a request, then requests
// dropped into it: a record created, read back, deleted, read back none.
// Its runtimes stopped, the folder removed.
// Skipped without the sources.
import test from '../../modules/node_modules/brittle/index.js'
import process from '../../modules/node_modules/bare-process/index.js'
import { spawnSync } from '../../modules/node_modules/bare-subprocess/index.js'
import fs, { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync, statSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname, resolve, relative } from '../../modules/node_modules/bare-path/index.js'
import os, { tmpdir } from '../../modules/node_modules/bare-os/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { openRepo, p2pgitBackend } from '../../modules/pear-full-square/mycelium-git/index.js'
import { asked, drop, layer, OUTBOX_LAYER } from '../../modules/pear-full-square/mrepo-base-request/index.js'
import { nameOf, latest } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import { ask, viewOf } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const alive = pid => spawnSync('kill', ['-0', String(pid)], { stdio: 'ignore' }).status === 0
const SOURCES = resolve(process.env.SOURCES || join(pkg, '..', '..', 'sources'))
const BOOT = join(SOURCES, 'haiccing', 'base-component-boot.bundle')
const ME = 'haiccing/base-package-crud'
const FIXTURE = 'haiccing/test-notes'
const NOTE = `${FIXTURE}/note`
const have = existsSync(BOOT) && existsSync(join(SOURCES, `${ME}.bundle`))

// The fixture's files, as a package's are in its bundle: crud's runtime
// config (its mrepo/ but its list), its own list (crud's, itself last), the
// topic laid and its type.
function fixture () {
  const files = {}
  const mine = join(pkg, 'mrepo')
  const walk = dir => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (n !== 'README.md') files[`/mrepo/${relative(mine, p)}`] = readFileSync(p) } }
  walk(mine)
  const list = JSON.parse(readFileSync(join(mine, 'packages', '.layer.json'), 'utf8'))
  files['/mrepo/packages/.layer.json'] = Buffer.from(JSON.stringify({ ...list, description: 'The test\'s mrepo: crud\'s list, this fixture last.', packages: [...list.packages, FIXTURE] }))
  files['/mrepo/avro/variants/main/notes.json'] = Buffer.from(JSON.stringify({ type: `${NOTE}/record` }))
  files['/mrepo/main/notes/.keep'] = Buffer.alloc(0)
  files['/types/note.avsc'] = Buffer.from(JSON.stringify({ type: 'record', name: 'haiccing.testNotes.note', doc: 'A note, the test\'s own.', fields: [{ name: 'text', type: 'string', doc: 'what it says' }, { name: 'state', type: 'string', default: 'new', doc: 'where it is' }] }))
  files['/package.json'] = Buffer.from(JSON.stringify({ name: 'test-notes', description: 'A fixture: one topic, notes, and its type.' }))
  files['/README.md'] = Buffer.from('# test-notes\n\nA fixture: one topic, notes, and its type.\n')
  return files
}

test('crud where it runs: a fixture deployed on crud\'s list, one topic laid; a record created (its value resolved), read back, deleted (a tombstone), read back none', { timeout: 240000, skip: !have }, async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'crud-deployed-'))
  const extra = mkdtempSync(join(tmpdir(), 'crud-fixture-'))
  const boot = viewOf(work, 'boot')
  const child = viewOf(work, 'local/notes')
  const registry = viewOf(work, 'local/avro-registry')
  try {
    const b = new Bundle()
    for (const [p, bytes] of Object.entries(fixture())) b.write(p, bytes)
    mkdirSync(join(extra, 'haiccing'), { recursive: true })
    writeFileSync(join(extra, 'haiccing', 'test-notes.bundle'), b.toBuffer())
    writeFileSync(join(extra, 'haiccing', 'manifest.json'), JSON.stringify({ packages: { [FIXTURE]: { file: 'haiccing/test-notes.bundle', addons: [] } } }))
    const r = spawnSync(os.execPath(), [BOOT, `--work=${work}`, `--sources=folder:${SOURCES}`, `--sources=folder:${extra}`], { stdio: ['ignore', 'pipe', 'pipe'] })
    t.is(r.status, 0, `the boot, from both sources folders: done ${r.stderr.toString()}`)
    const repoOf = dir => openRepo(p2pgitBackend(join(dir, '.git'), { fs }))
    // A request as the haicc command drops one, into an mrepo's inbox; its
    // answer read from that mrepo's outbox under its offset.
    const typed = async (dir, uri, line, tries = 900) => {
      const offset = drop(dir, asked(line, { from: 'terminal', to: uri, reply: '/haicc/terminal' }))
      let v = null
      for (let i = 0; i < tries && !v; i++) { v = await layer({ repo: repoOf(dir) }, OUTBOX_LAYER).read(nameOf(offset)).then(x => x.value, () => null); if (!v) await wait(100) }
      return v?.returned ?? null
    }
    const deployed = await typed(boot, 'local/boot', `boot/deploy notes ${FIXTURE}`)
    t.alike([deployed?.status, deployed?.message.split('\n')[0]], ['done', `Deployed notes as local/notes, from ${FIXTURE}.`], `deployed as a child, by a request: ${deployed?.message}`)

    // a record created: its value the input resolved to the topic's type
    const made = await typed(child, 'local/notes', 'crud/create notes \'{"text":"buy milk","more":1}\'')
    t.is(made?.status, 'done', `created: ${made?.message}`)
    const mine = repoOf(child)
    const stored = async () => { const out = []; for (const [p] of (await mine.select('/main/notes/*')).sort(([a], [z]) => (a < z ? -1 : 1))) if (/\/\d{13}\.json$/.test(p)) out.push(JSON.parse((await mine.read(p)).toString())); return out }
    const [rec] = await stored()
    t.alike([rec?.topic, rec?.headers.valueType, rec?.value], ['/main/notes', NOTE, { text: 'buy milk', state: 'new' }], 'a data change record in the topic\'s folder: its topic, its type the variant\'s less /record, its value resolved (an extra dropped, a default given), the type requested of the registry')
    t.is(made?.message, `Added to main/notes: notes/*[@offset=${rec?.offset}], a ${NOTE}.`, 'said: where, its address, its type')
    t.ok(Object.keys((await latest(mine, '/avro/types'))?.value?.types ?? {}).includes(NOTE), 'its type requested of the schema registry, held in the child\'s avro layer')

    // read back: the record, its data attached
    const read = await typed(child, 'local/notes', 'crud/read notes/*')
    t.alike([read?.status, read?.message], ['done', `1 at main/notes/*:\nnotes/*[@offset=${rec?.offset}]: a ${NOTE}`], 'read back: the record, by its address and its type')
    t.alike((read?.attachments ?? []).map(a => a.name), [`notes/*[@offset=${rec?.offset}]`], 'its data attached, under its address')

    // deleted: a tombstone; read back none
    const gone = await typed(child, 'local/notes', 'crud/delete notes')
    const [, tomb] = await stored()
    t.alike([gone?.status, tomb?.value, tomb?.headers.valueType], ['done', null, NOTE], `deleted: a tombstone, a record with no value: ${gone?.message}`)
    const back = await typed(child, 'local/notes', 'crud/read notes/*')
    t.alike([back?.status, back?.message.split('\n').slice(0, 2), (back?.attachments ?? []).length], ['done', ['2 at main/notes/*:', `notes/*[@offset=${tomb?.offset}]: none, deleted`], 1], 'read back: the latest none, in words; the record before it still read (the history stays)')

    const down = await typed(boot, 'local/boot', 'boot/teardown notes')
    t.alike([down?.status, existsSync(child)], ['done', false], 'torn down: its folder gone')
  } finally {
    // whatever happened: its runtimes stopped, then its folders removed
    for (const d of [child, registry, boot]) {
      const s = await ask({ repo: d, op: 'status' }).catch(() => null)
      if (!s?.pid) continue
      await ask({ repo: d, op: 'stop' }).catch(() => null)
      for (let i = 0; i < 100 && alive(s.pid); i++) await wait(100)
      if (alive(s.pid)) { try { os.kill(s.pid, 'SIGTERM') } catch {} }
      t.absent(alive(s.pid), `nothing left running: ${d.slice(work.length + 1)}`)
    }
    for (const f of [work, extra]) rmSync(f, { recursive: true, force: true })
  }
})
