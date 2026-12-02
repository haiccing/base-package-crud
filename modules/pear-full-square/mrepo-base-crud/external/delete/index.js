// delete: crud/delete <URI>, a tombstone added to the topic the URI names
// (README.md beside it). Exported as remove: delete is a word of the
// language.
import { topicAt, added, addressOf, wordsOf } from '../../internal/topic/index.js'

// log: the query's, through exec.xpath
export async function remove (exec, { uri }) {
  const t = await topicAt(exec, uri)
  // no topic selected: nothing to add to
  if (!t) return `No topic at ${wordsOf(uri)}: nothing added.`
  const rec = added(exec, t, null)
  return `Deleted at ${t.layer}/${t.topic}: a tombstone added, ${addressOf(t.topic, rec.offset)}.`
}
