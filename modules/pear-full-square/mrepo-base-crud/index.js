// mrepo-base-crud: its documented methods, a directory each (README.md beside each).
//   external/   the crud protocol's actions: create, read, delete
//   internal/   topic: the topic a URI names, a record added to it
export { create } from './external/create/index.js'
export { read } from './external/read/index.js'
export { remove } from './external/delete/index.js'
export { topicAt, added, addressOf, wordsOf } from './internal/topic/index.js'
