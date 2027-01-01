# App structure

Before the first screen, the app has to know a few things: is the phone safe, is someone logged in, is there a PIN, which theme to use.

The order in [`_layout.tsx`](_layout.tsx) matters:

1. **Error boundary,** so a crash shows "try again" and doesn't close the app
2. **Device check,** so on a rooted phone the login tokens are never read
3. **Shared state:** login, PIN, company, theme
4. **Screens**

- **No nested providers.** All nine are in [one list](AppProviders.tsx), and [`CompoundProvider`](CompoundProvider.tsx) puts them together.
- **Four themes, light and dark for users and companies.** Screens use names like `primary` and never a real color, so a new theme is just a new set of values.
