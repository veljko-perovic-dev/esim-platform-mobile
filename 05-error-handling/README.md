# Error handling

On a server I can open the log. When the app fails on someone's phone in another country, I see nothing.

So every error goes through [one service](ErrorService.ts). It makes two texts, one for us and one for the user, in separate fields, so a technical message can't end up on the screen.

- **Category** says what happened and decides what the user reads.
- **Severity** says how bad it is. A wrong password stays in the log, a failed purchase [comes to our Teams channel](teamsWebhook.ts).
- **Each main screen has its own [boundary](FeatureErrorBoundary.tsx).** When one crashes, the rest of the app works.

Passwords, tokens and PINs are removed and emails are hidden before anything is saved. The same error is sent at most once in 30 seconds, because nobody reads a channel full of the same message.
