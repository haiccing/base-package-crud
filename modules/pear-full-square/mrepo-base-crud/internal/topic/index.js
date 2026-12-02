// topic: the topic a request's URI names, as the walk finds it, and a data
// change record added to it where it is stored (README.md beside it).
import { next, pathOf } from 'mycelium-topic-folder'
import { segmented, joined } from 'mycelium-uri'

// A topic's records are of its variant's type, a record type
// (<type>/record): their values of <type>.
const valueTypeOf = variant => variant.slice(0, -'/record'.length)

// topicAt(exec, uri) -> { layer, topic, type }: the topic at the URI, its
// records read logically (<uri>/*): the request's metadata is what the walk
// found there, the topic's position and its variant (mrepo-base-xpath,
// query). The request is made, not read. null: it selects no topic's
// records (no record variant there).
// log: the query's, through exec.xpath
export async function topicAt (exec, uri) {
  const r = await exec.xpath([...uri.slice(0, -1), `${uri.at(-1)}/*`])
  const { physical } = r.metadata()
  if (!physical.variant) return null
  return { layer: r.layer, topic: physical.topic, type: valueTypeOf(physical.variant) }
}

// What a URI says, in words: the whole, its layer first.
export const wordsOf = uri => joined(segmented(uri))

// added(exec, topic, value) -> the record: a data change record of the
// topic's type, value null a tombstone, put where its storage says (a flat
// topic: in its folder, under its offset); its topic named from the mrepo's
// root, /<layer>/<position>, as the runtime's records name theirs.
// log: none (the action says what it added)
export function added (exec, { layer, topic, type }, value) {
  const rec = next(`/${layer}/${topic}`, type, value)
  exec.put(pathOf(`${layer}/${topic}`, rec.offset), Buffer.from(JSON.stringify(rec) + '\n'))
  return rec
}

// A record's logical address in its topic, as a read of it gives it.
export const addressOf = (topic, offset) => `${topic}/*[@offset=${offset}]`
