# delete

Adds a tombstone to the topic a URI names: a data change record with no value.

The topic is found as `create` finds it; the tombstone is put as
`create` puts a record, of the topic's type. The topic, its history and
its structure stay; read back, the tombstone is said as none. A repeat
adds another.

## Signature

`remove(exec, { uri })`: requested as `crud/delete <URI>`. Exported as
`remove`, mounted as the action `delete`.

## Returns

What it added, in words:

```
Deleted at main/notes: a tombstone added, notes/*[@offset=1796202977584].
```

A URI that selects no topic's records: nothing added, said, as
`create`'s.

## Errors

None of its own (happy path): what fails, fails the request.
