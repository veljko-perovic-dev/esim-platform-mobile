# eSIM list

For each eSIM you want to see how much data is left. That number comes from the provider and it's slow, so a list that waits for all of them would open late every time.

[The list](MyEsimsScreen.tsx) opens first, and each card loads its own number after that.

- Only cards on the screen ask for it. With twenty eSIMs and three visible, that is three requests.
- If one fails, [that card](EsimCard/EsimCardUsage.tsx) shows "tap to try again" and the others work.

[The card](EsimCard/index.tsx) is made of parts: header, usage, expiry. A screen that doesn't need one of them leaves it out, so there is no pile of `showThis` and `hideThat` options.
