# App structure

Before the first screen, the app has to know a few things: is the phone safe, is someone logged in, is there a PIN, which theme to use.

The order in [`_layout.tsx`](_layout.tsx) matters:

1. **Error boundary,** so a crash shows "try again" and doesn't close the app
2. **Device check.** On a rooted phone we don't even read the tokens
3. **Shared state:** login, PIN, company, theme
4. **Screens**

Nine providers inside each other were hard to read, so [`CompoundProvider`](CompoundProvider.tsx) builds them from [a list](AppProviders.tsx).

There are four themes, light and dark for users and for companies. Screens use names like `primary` and never a real color, so a new theme is just a new set of values.
