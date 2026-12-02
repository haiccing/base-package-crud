# notes

Adds, reads and deletes the data change records of a topic that exists.

A topic is laid by the package that defines the mrepo; here, `notes`,
its records' type `note` (a `text`, a `state` defaulting to `new`).
Each create adds a record, the latest the data; a delete adds a
tombstone; a read answers with what its URI selects, the latest first.

Untested while the how-to runner is parked: it needs an mrepo whose
package lays `notes` (crud's `deployed` test lays it in a fixture).
