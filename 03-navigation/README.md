# Navigation

You can be logged out, locked, without a PIN or fully logged in, and each of these leads to a different screen. If every screen checked that alone, sooner or later one would forget.

- [`AuthGate`](AuthGate.tsx) is the only place that decides. It covers opening the app, coming back after a break and a login that expires while you work.
- It waits until the session is read, so you don't see the login screen for half a second on every start.
- Everything around login uses `replace` and not `push`. Otherwise "back" would open the screen that is locked.
- All routes are in [one class](navigation.ts), with typed parameters.

Login and checkout have their own folders with screenshots turned off. A new screen in there is protected without anyone thinking about it.
