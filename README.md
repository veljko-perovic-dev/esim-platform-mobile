# eSIM platform: mobile app

The app where travellers buy eSIMs, install them and see how much data is left. Companies use the same app for their employees.

**My first mobile app.** I came from .NET, took on the whole app and built most of it in six months, from the first screen to the builds for testers.

The full product is private, so these are only selected parts, with names changed and styles removed. They are here to be read and don't build on their own.

**Stack:** React Native, Expo, Expo Router, TypeScript, TanStack Query, Zod, NativeWind, i18next, Jest

| | |
|---|---|
| [App structure](01-app-structure) | What has to be ready before the first screen |
| [Events](02-events) | How parts of the app talk without depending on each other |
| [Navigation](03-navigation) | One place decides which screen you may see |
| [API client](04-api-client) | An expired login renews itself |
| [Error handling](05-error-handling) | A clear message for the user, details for us |
| [Server data](06-server-data) | Fresh data without asking for it all the time |
| [Current eSIM](07-current-esim) | The app finds the right eSIM when you land |
| [PIN login](08-pin-login) | A short PIN that is safe even if the phone is not |
| [eSIM list](09-esim-list) | A list that opens fast although its data is slow |

## Architecture

```mermaid
flowchart TB
    Routes[app<br/>routes, one file for each screen] --> Screens[Screens and components]
    Screens --> Hooks[Hooks<br/>data and actions for screens]
    Hooks --> Services[Services<br/>login, PIN, eSIMs, errors]
    Hooks --> Cache[Server data cache<br/>TanStack Query]
    Cache --> Services
    Services --> Client[API client]
    Client --> API[(Backend API)]
    Services --> Phone[(Phone<br/>secure storage, location)]
```

Each layer knows only the one below it. When something has to go the other way, for example when the login expires, it sends an [event](02-events).

**The rules are in services, not in screens.** That way I can test them without a phone: which eSIM to choose, when to renew the login, what to delete after logout.

**The server has the last word.** The price, the PIN and the user's rights are checked there, because anything on the phone can be changed.
