// create: crud/create <URI> <value>, a data change record added to the
// topic the URI names (README.md beside it).
import { resolved } from 'mycelium-avro'
import { topicAt, added, addressOf, wordsOf } from '../../internal/topic/index.js'

// log: the query's, through exec.xpath; the type's request, the runtime's
export async function create (exec, { uri, args = [] }) {
  const t = await topicAt(exec, uri)
  // no topic selected: nothing to add to
  if (!t) return `No topic at ${wordsOf(uri)}: nothing added.`
  // the input as the topic's type has it: what the type does not name
  // dropped, what is missing given its default (mycelium-avro)
  await exec.runtime.requestTypes?.([t.type])
  const value = resolved(exec.runtime.types.type(t.type), JSON.parse(args[0]))
  const rec = added(exec, t, value)
  const at = addressOf(t.topic, rec.offset)
  return { message: `Added to ${t.layer}/${t.topic}: ${at}, a ${t.type}.`, attachments: [{ name: at, type: t.type, value }] }
}
