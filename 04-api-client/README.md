# API client

When the access token expires, [the client](client.ts) gets a new one and repeats the request. The screen never finds out.

The hard part is when several requests fail at once. A refresh token works only once, so if each of them refreshed on its own, the first would succeed and the rest would log the user out. In [`TokenRefreshService`](TokenRefreshService.ts) they all wait for the same refresh.

- **Refused is not the same as unavailable.** If the server refuses the token, you log in again. If you are in a tunnel, you stay logged in.
- **Every request has a time limit,** because `fetch` in React Native can wait forever.
- **The status stays on the [error](ApiRequestError.ts),** so the cache knows that a 503 is worth another try and a 404 isn't.
