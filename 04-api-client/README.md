# API client

When the access token expires, [the client](client.ts) gets a new one and repeats the request. The user never notices.

- **Requests share one refresh.** Several can fail at the same moment, and a refresh token works only once. If each of them used it, the first would succeed and the others would fail, so [they all wait for the same one](TokenRefreshService.ts).
- **Refused is not the same as unavailable.** If the server refuses the token, the user logs in again. If the phone is in a tunnel, the user stays logged in.
- **Every request has a time limit.** In React Native, `fetch` can wait forever.
