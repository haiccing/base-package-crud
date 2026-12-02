# read

Reads what a URI selects: a record's data attached by its type, a tombstone said as none.

The URI is the query, made into its `XPathRequest` (`exec.xpath`,
`mrepo-base-xpath`), fixed at the topic's latest offset and read to its
end: no limit. Read logically, the reading when nothing is said: a topic
as its records, the latest first, each at its address
(`notes/*[@offset=<offset>]`); bounds on `@offset` the selection
(`notes/*[@offset>=<offset>]`); a query says where, never how many.
`--flags physical` reads as stored, in the tree's order
(`notes/<offset>.json`).

## Signature

`read(exec, { uri, flags })`: requested as `crud/read <URI>`.

## Returns

How many and where, then a line each, in words:

```
2 at main/notes/*:
notes/*[@offset=1796202977584]: none, deleted
notes/*[@offset=1796202977583]: a haiccing/test-notes/note
```

- A data change record: its value attached, named by its address, typed
  by its record's `valueType`.
- A tombstone: `none, deleted`; nothing attached.
- A file that is no record: its content, in the line. A value inside a
  document: it, in the line. A folder or a node, resolved (the topic's
  own position, `notes`, among them: its folder): no record to read,
  its kind and its variant where it has one said.
- Nothing there: `Nothing at <URI>.`

## Errors

None of its own (happy path): what the query refuses fails the request
(`mrepo-base-xpath`, `query`). A query that selects nothing is no
error: `Nothing at <URI>.`
