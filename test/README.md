# test/

The crud package's tests: two of its own, `mounted` and `deployed`, and the generic ones, a folder each.

## Links

- [mounted](mounted/)
- [deployed](deployed/)
- [info](info/)
- [code](code/)
- [mrepo](mrepo/)
- [package](package/)
- [modules](modules/)
- [info-in-situ](info-in-situ/)
- [mrepo-in-situ](mrepo-in-situ/)

## Sets

| set | tests |
|---|---|
| `validate` | `mounted`, `deployed`, `info`, `code`, `mrepo`, `package` |
| `validate-in-situ` | `info-in-situ`, `mrepo-in-situ`: run in a running mrepo with `runtime run` |
| `full` | `mounted`, `deployed`, `info`, `code`, `mrepo`, `package`, `modules` |
