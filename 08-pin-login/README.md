# PIN login

Typing a password every time is slow, so users get a PIN. But a phone can be lost, and four digits are easy to guess.

The first version kept the PIN on the phone. Anyone who got into the storage could try all 10,000 in a second, so I moved the check to the server. [The phone](PinService.ts) now only knows that a PIN exists.

- **The PIN works on one phone,** because the request carries [its id](DeviceIdentifier.ts).
- **The PIN is a real login.** The server returns new tokens, so it works even after the old session has expired.
- **"I don't know" is not "no".** If the app [can't check](PinEndpoints.ts) whether there is a PIN, it uses the last known answer. Otherwise airplane mode would open the app.

[The countdown](usePinLockState.ts) always calculates from the end time, because timers stop in the background.
