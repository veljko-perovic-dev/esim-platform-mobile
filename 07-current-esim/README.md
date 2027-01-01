# Current eSIM

You can have an eSIM for Spain, one for Europe and one from an old trip. When you land, the app should pick the one that works there.

[It decides](CurrentSimService.ts) in this order:

1. Only one works in this country, so take it
2. You already chose one for this country
3. One was used at least a week after the others
4. Otherwise ask, and remember the answer

I would rather ask than guess. A wrong choice costs money or leaves you without internet, and a question costs two seconds.

The rules are [plain functions](EsimMatcher.ts), so [the tests](EsimMatcher.test.ts) cover every case. Otherwise I would have to travel to test this.
