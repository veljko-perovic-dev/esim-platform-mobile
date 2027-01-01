# PIN login

Typing a password every time is slow, so users get a PIN. But a phone can be lost, and a short PIN is easy to guess.

- **The PIN works on one phone,** because the request carries [its id](DeviceIdentifier.ts).
- **The PIN is a real login.** The server returns new tokens, so it works even after the old session has expired.
- **The server counts the attempts.** A counter on the phone could be reset by reinstalling the app.
- **"I don't know" is not "no".** If the app [can't check](PinService.ts) whether there is a PIN, it uses the last known answer. Otherwise airplane mode would open the app.

[The countdown](usePinLockState.ts) always calculates from the end time, because timers stop in the background.
