# Events

When you log out, the lock has to open, the cache has to be cleared, the company theme has to go and the login screen has to appear. The logout button shouldn't know about any of that.

At first the contexts used each other directly, and a change in one reached all the others. Now they send [events](AppEvents.ts). `AUTH_LOGOUT` goes out, and everyone does their own part.

It also solved another problem. The API client is the first to know that the login has expired, but it's a plain file and can't use React hooks. It can send an event.

All events and their data are typed, so [the emitter](EventEmitter.ts) won't compile if I send the wrong thing.

[`LockContext`](LockContext.tsx) is a good example. It locks the app after five minutes in the background, and learns about the login and the PIN only from events.
