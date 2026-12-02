// read: crud/read <URI>, what the URI selects, a record's data attached
// (README.md beside it).
import { modeOf } from 'mrepo-base-request'
import { wordsOf } from '../../internal/topic/index.js'

// A data change record: its value's type in its headers.
const isRecord = c => Boolean(c) && typeof c === 'object' && typeof c.headers?.valueType === 'string' && 'value' in c

// log: the query's, through exec.xpath (how the URI is read: logically, a
// topic as its records; as stored with --flags physical)
export async function read (exec, { uri, flags = {} }) {
  const found = await (await exec.xpath(uri, { mode: modeOf(flags) })).all()
  const lines = []
  const attachments = []
  for (const ref of found) {
    if (ref.kind === 'file') {
      const c = await ref.content()
      if (!isRecord(c)) { lines.push(`${ref.at}: a file, ${JSON.stringify(c)}`); continue }
      // a tombstone: none, said, nothing attached
      if (c.value === null) { lines.push(`${ref.at}: none, deleted`); continue }
      lines.push(`${ref.at}: a ${c.headers.valueType}`)
      attachments.push({ name: ref.at, type: c.headers.valueType, value: c.value })
    } else if (ref.kind === 'value') lines.push(`${ref.at}: ${JSON.stringify(ref.value)}`)
    // a folder or a node resolved: nothing to read there, no record
    else lines.push(`${ref.at}: no record to read (a ${ref.kind}${ref.variant ? `, ${ref.variant}` : ''})`)
  }
  const whole = wordsOf(uri)
  const message = found.length ? [`${found.length} at ${whole}:`, ...lines].join('\n') : `Nothing at ${whole}.`
  return attachments.length ? { message, attachments } : message
}
