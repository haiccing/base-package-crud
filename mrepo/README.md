# mrepo/

The crud package's part of an mrepo's structure: its list and its runtime config.

- **Its packages** (`packages/.layer.json`): the runtime package's
  ring (runtime, info, help, haici, protocol, service), this package last: an mrepo
  that comes up whole, crud active in it.
- **Its hooks** (`runtime/hooks/`): at `boot`, `haici`, `help`,
  `info`, `runtime`, `service` and `crud` activated; at `commission`, its service
  initialised and started; at `initialise`, its info extracted.
- **No topic of its own**: the package that defines the mrepo lays
  the topics crud adds to.

## Runtime config

As the runtime package's: the service state's first record,
`runtime/service-state/first.json`, `booted`; the link to the schema
registry, `avro/registry/link/first.json` (`{ "uri":
"local/avro-registry" }`), and its links' index, `links/first.json`
(its registry link in it), each a laid record. Runtime config is laid
in only when this package is the one deployed, the last of its own
list; a package that lists crud states its own.
