# base-package-crud

The crud protocol: the generic actions on an mrepo's data, data change records created, read and deleted by URI.

An mrepo that links it adds data to the topics its structure lays:
`crud/create` adds a data change record to a topic that exists, its
value the input resolved to the topic's type; `crud/read` answers with
what a URI selects, a record's data attached; `crud/delete` adds a
tombstone. There is no update.

## Links

- [create](modules/pear-full-square/mrepo-base-crud/external/create/)
- [read](modules/pear-full-square/mrepo-base-crud/external/read/)
- [delete](modules/pear-full-square/mrepo-base-crud/external/delete/)
- [mrepo](mrepo/)
- [howto](howto/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Included packages

- [base-package-runtime](../base-package-runtime/)
- [base-package-info](../base-package-info/)
- [base-package-help](../base-package-help/)
- [base-package-haici](../base-package-haici/)
- [base-package-protocol](../base-package-protocol/)
- [base-package-service](../base-package-service/)

## Topics

A topic is a position whose structure is in place: its variant, in the
`avro` layer, a record type (`<type>/record`), laid by the package that
defines the mrepo. Its records are data change records, each its value
of `<type>`, the latest the data; a tombstone, a record with no value,
says it is gone. A URI names a topic by its logical position
(`notes`), its records by their addresses (`notes/*[@offset=<offset>]`);
a record is written where the topic stores it (`main/notes/<offset>.json`).

## Decided

Built with this step, crud out of the parked list:

- **`crud/create` writes records, not structure** (the human, 2026-12-02: "Let's start with crud/create creating records and not structure. I prefer to have the discussion of crud and structure creation separately, later. So now we can assume that there is already an expected schema, and crud/create has input data -> avro checks if that data is compatble with the required schema (additional data dropped, defaults given, ...) When data gets saved (default case) it is assumed that structure is in place and no schema is needed for input."): the structure
  at a position, its expected schema (the variant there, in the `avro`
  layer), is assumed in place; crud's creation of structure is a
  discussion of its own, later.
- **The input resolved against the expected schema**: the data given
  to `crud/create` checked by AVRO as compatible with the schema the
  structure names: data the schema does not name dropped, what is
  missing given its default. The record
  saved carries the schema's type; no schema comes with the input.
- **Only to a topic that exists** (the human, 2026-12-02: "data can only be added to topics that exist already (creating topics not in scope)"): crud adds data to a topic
  already there, its structure in place; creating a topic is not in
  scope.
- **Tested where it runs, on structure deployed** (the human, 2026-12-02: "structure is deployed at the moment and crud can be tested, then we get all the other components back"): structure
  comes with a deploy, laid by the package that defines the mrepo. Crud
  is given its list as the runtime package's ring is made, crud added
  (the runtime, info, help, haici, protocol, service, crud: it comes up whole, its
  commission run); its `deployed` test, as the runtime package's, makes
  an install, deploys an mrepo from crud's list with a test package
  that lays one topic and its type (a fixture: nothing laid in crud's
  own `main`), and drops requests into it: a record created, read
  back, deleted (a tombstone), read back none (the human, 2026-12-02:
  "Agree", to the re-review's shape). The components that carry crud
  bring their own structure when they come back.
- **A data change record added to the topic** (the human, 2026-12-02: "At the moment we are only dealing with data change records, so it add a data change record to the topic. (That also means that update is not in play)."): the structure in
  place at a position is a topic (its variant a record type, `<type>/record`);
  `crud/create` adds a data change record to it, every time, the latest
  the data; a repeat adds another. No `update`.
- **Logical URIs, the record where it is stored** (the human, 2026-12-02: "And crud/create must drop in the proper physical folder, its xpath is logical."; "(a), tombstone, and read as proposed"; "default logical xpath, physical with flag"): every crud
  URI read logically by default, as stored with `--flags physical`;
  `crud/create` names the topic by its logical position and writes the
  record into its physical folder, as the topic's storage says
  (`base-docs-xpath`, "What a command writes to is addressed as stored").
- **`crud/read`**: what `exec.xpath` selects, each record's data the
  answer, a tombstone said as none (in words, not attached); a topic's
  query says where, never how many (`base-docs-xpath`, "A query says
  where, never how many"): `notes/*`, bounds on `@offset`
  (`notes/*[@offset=...]`, `notes/*[@offset>=...]`), filters on the
  data; as stored with the flag (the human, 2026-12-02: "why
  only latest when xpath allows for all sort of filtering?"; "what is
  the specification of XPathRequest? It is all in there."): the URI the
  query, its bounds and filters the selection; the `XPathRequest`
  made from it, fixed at its offset, read to its end (`all()`), each
  record's content loaded as it is read, kept in the XPath log
  (`base-docs-xpath`, "Single access point"); no limit (the human,
  2026-12-02: "A crud/read takes the XPathRequest and request the full
  set with the corresponding data. There are no limits. We are
  designing, doing first implementation, an MVP. From there we move
  towards a robust solution, one step at a time.").
- **`crud/delete` adds a tombstone**: a data change record with no
  value; the topic, its history and its structure stay; a repeat adds
  another.
- **`.node.json` retired; a query into data later** (the human, 2026-12-02: "retire .node.json with this step"; "wait with query into data ( that is boundary crossing ) unless you really need it now"; "start with simple create, read and delete of data change records"): crud
  starts with create, read and delete of data change records; a query
  reading into a record's value (`swarms/*[state='started']`) is a
  boundary crossed, later.
- **Plain nodes only; a link the deploy's alone** (the human,
  2026-12-02: "(a), crud plain nodes only, It is deploy that creates
  mrepo links, other ways of linked data haven't been decided yet, not
  in scope"): crud gives no node a kind, makes or removes no link.

## Config

The `crud` protocol's, in `protocol.js`: where each action is offered,
what it takes.

| action | offered at | target | arguments |
|---|---|---|---|
| `create` | anywhere in `main` | the topic | its value, JSON |
| `read` | anywhere in `main` | what it selects | none; `--flags physical` reads as stored |
| `delete` | anywhere in `main` | the topic | none |

There is no `update`: asked for, it is answered with the actions there
are.

## Package

- `protocol.js`: the `crud` protocol, its config and its actions, from
  `mrepo-base-crud`.
- `main.js`: the dispatcher, the bundle's main, generated.
- `mrepo/`: its list, the runtime package's mrepo with crud added, and
  its runtime config ([mrepo](mrepo/)); no topic of its own: the
  package that defines an mrepo lays its topics.
