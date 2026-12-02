# test/

The tests of mrepo-base-crud, a section per file, each test by its name.

## `crud.test.js`

- create: a data change record added to the topic, where it is stored; the input resolved to its type, an extra dropped, a default given
- read: what the URI selects, logically, the latest first; each record's data attached by its type; at an offset, from one on; as stored with --flags physical
- delete: a tombstone added; read back, said as none, nothing attached; the topic and its history stay
