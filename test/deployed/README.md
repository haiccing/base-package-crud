# test/deployed/

The package's own test of crud where it runs: an install of the test's own, a topic deployed, requests dropped into it.

A work folder in the temporary folder; a fixture package,
`haiccing/test-notes`, in a second sources folder: its list crud's with
itself last, crud's runtime config its own, one topic laid
(`main/notes`, its variant `haiccing/test-notes/note/record`, its
folder kept by `.keep`) and its type (`note`: a `text`, a `state`
defaulting to `new`). The boot run from both sources; the fixture
deployed as a child by a request; its runtimes stopped and the folders
removed after.

## What it checks

- **Deployed as a child**, by a request, as the `haicc` command would.
- **A record created** (`crud/create notes '{"text":"buy milk","more":1}'`):
  a data change record in the topic's folder, its topic `/main/notes`,
  its type the variant's less `/record`, its value resolved (`more`
  dropped, `state` given its default): its type requested of the
  schema registry, which holds it from the sources, and held after in
  the child's `avro` layer.
- **Read back** (`crud/read notes/*`): the record by its address and
  its type, its data attached.
- **Deleted** (`crud/delete notes`): a tombstone, a record with no
  value; **read back**: the latest none, in words, the record before it
  still read.
- **Torn down**, nothing left running.

## Sources

`SOURCES`: the sources folder, with the boot component's bundle and the
packages' (after `tools/release.js`; the pre-release sets it). Skipped
without them.
