# test/mounted/

The package's own test: its protocol as it is mounted, without an mrepo.

The package's `protocol.js` is what a runtime loads. It is loaded here
and checked: what it provides, its config, and each action run on a
minimal execution in memory, the mrepo's real query behind its
`exec.xpath`, one topic laid (`main/notes`, its variant a record type,
its type held).

## What it checks

- **What it provides**: one protocol, `crud`, with a function for every
  action configured and no other.
- **Its config, value by value**: the package that brings it; `create`,
  `read` and `delete` anywhere in `main`, no `update`; a target for
  `create` and `delete`, `create`'s value; no state.
- **Its actions**: a record created, where it is written and its value
  resolved (an extra dropped, a default given); read back, its data
  attached; deleted, a tombstone; read back, none in words.
- **Nothing forgotten**: the last test fails when the config names an
  action that was not run here, or one that wrote nothing into the
  request's log as it ran.

## Not here

The protocol in a running mrepo: the `deployed` test.
