// base-package-crud's protocol: crud, the generic actions on an mrepo's
// data: data change records created, read and deleted by URI, in a topic
// that exists. Linked into an mrepo, its config is loaded by the runtime
// and its actions run.
// The work is mrepo-base-crud's; here the mounting (its
// delete is the module's remove: delete is a word of the language).
import { create, read, remove } from './modules/pear-full-square/mrepo-base-crud/index.js'

// The crud protocol's config, the package's: create, read and delete, anywhere in main.
// create and delete need a target, a topic. There is no update: asking
// for it is answered with the actions there are.
export const protocols = {
  crud: {
    package: 'haiccing/base-package-crud',
    description: 'Data change records created, read and deleted by URI, in a topic that exists.',
    actions: {
      create: { uris: ['**'], target: true, args: ['value'], description: 'A data change record added to the topic named, its value the one given (JSON) resolved to the topic\'s type: what it does not name dropped, what is missing given its default.' },
      read: { uris: ['**'], description: 'What a URI selects, read logically (as stored with --flags physical): a record\'s data attached by its type, a tombstone said as none.' },
      delete: { uris: ['**'], target: true, description: 'A tombstone added to the topic named: a data change record with no value; the topic and its history stay.' }
    }
  }
}

export const actions = {
  crud: { create, read, delete: remove }
}
