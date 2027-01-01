# Events

When a user logs out, the lock has to open, the cache has to be cleared, the company theme has to go and the login screen has to appear. The logout button shouldn't know about any of that.

- **One event, and everyone does their own part.** The button only sends [`AUTH_LOGOUT`](AppEvents.ts). At first the contexts used each other directly, and a change in one reached all the others.
- **It works outside React too.** The API client is the first to know that the login has expired, but it can't use hooks. It can send an event.
- **Every event is typed.** Sending the wrong data [doesn't compile](EventEmitter.ts).

[`LockContext`](LockContext.tsx) shows it in practice: it learns about the login and the PIN only from events.
