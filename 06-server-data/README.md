# Server data

The same eSIM is in the list, on its own screen and in the order. They should all show the same thing, without asking the server every time.

I used TanStack Query and not Redux. Almost everything we would keep in Redux is a copy of server data, and TanStack Query already knows when a copy is old.

- **How long data is fresh** [depends on what it is](useEsimsQueries.ts): countries for an hour, prices for five minutes, data usage for 30 seconds.
- **What changed after an action** is in [one file](CacheInvalidation.ts). The purchase only says "order completed".
- **After logout everything is deleted** except the public catalog. If someone adds new data and forgets about it, the next user still won't see it.
- **Purchases are [never repeated](QueryClient.ts).** If the answer got lost, the eSIM may already exist.

When the connection drops, what is already loaded stays on the screen and refreshes when it comes back.
