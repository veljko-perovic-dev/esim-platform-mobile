# Navigation

A user can be logged out, locked, without a PIN or fully logged in, and each of these leads to a different screen. If every screen checked that on its own, sooner or later one would forget.

- **[`AuthGate`](AuthGate.tsx) is the only place that decides.** It covers opening the app, coming back after a break and a login that expires while the app is in use.
- **It waits until the session is read.** Otherwise a logged-in user would see the login screen for a moment on every start.
- **Login and PIN screens use `replace`, not `push`.** The "back" button can't open the screen that was just locked.
