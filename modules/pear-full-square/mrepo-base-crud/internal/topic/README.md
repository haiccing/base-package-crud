# topic

The topic a request's URI names, and a data change record added to it where it is stored.

## Signature

- `topicAt(exec, uri)`: the topic at the URI.
- `added(exec, topic, value)`: a record added to it.
- `addressOf(topic, offset)`: a record's logical address.
- `wordsOf(uri)`: a URI in words.

## Returns

- `topicAt`: `{ layer, topic, type }`: its layer, its position below it,
  its records' value type (its variant less `/record`). Its records'
  request (`<URI>/*`, `exec.xpath`) is made, not read: its metadata
  says what the walk found (`mrepo-base-xpath`, `query`). `null`: it
  selects no topic's records (no record variant there).
- `wordsOf(uri)`: a URI in words, its layer first.
- `added`: the record (`mycelium-topic-folder`, `next`): its topic
  `/<layer>/<position>`, its value's type, its value (null: a
  tombstone), its offset; put at `pathOf(<layer>/<position>, offset)`,
  a flat topic's record path.
- `addressOf`: `<topic>/*[@offset=<offset>]`.

## Design

- Paths are written relative, from the mrepo's root.
- A flat topic only: a stream topic is in no layer an action writes.
