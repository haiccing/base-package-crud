# mrepo-base-crud

The mrepo crud protocol: data change records created, read and deleted by URI, in a topic that exists.

The generic actions on an mrepo's data. A URI names a topic by its
logical position, its structure in place (its variant a record type,
laid by the package that defines the mrepo); `create` adds a data
change record to it, its value the input resolved to the topic's type;
`delete` adds a tombstone; `read` answers with what a URI selects, read
by `mrepo-base-xpath` through `exec.xpath`. There is no update.
Offered by `haiccing/base-package-crud`.

## Links

- [external](external/)
- [internal](internal/)
- [test](test/)

## Commands

```
haicc . crud/create notes {"text":"buy milk"}
haicc . crud/read notes/*
haicc . crud/read "notes/*[@offset>=1796202977583]"
haicc . crud/read notes/* --flags physical
haicc . crud/delete notes
```

## Rules

- **Records, not structure**: the topic and its type are in place;
  crud makes no topic, no position, no link, gives no node a kind.
- **Every create adds a record**: the latest is the data; a repeat adds
  another. A delete adds a tombstone, a record with no value; the
  topic, its history and its structure stay.
- **Logical URIs**: a topic named by its position, its records by their
  addresses (`notes/*[@offset=<offset>]`); written where its storage
  says. `--flags physical` reads as stored.
- **Main from outside**: a request from outside names positions in
  `main`; the mrepo's own name the layer first.

## Tests

- `brittle-bare test/*.test.js` (Bare installed): the actions on an execution written for them, the mrepo's real query behind it.
