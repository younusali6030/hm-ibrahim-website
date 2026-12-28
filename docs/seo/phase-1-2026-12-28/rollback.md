# How to undo this release

**Before release:** nothing is live, so there is nothing to undo.

**Fastest, after release:** Vercel > Project > Deployments > the deployment before this one > **Instant Rollback**. The old site is back in about a minute. Vercel then stops putting new deployments live until you undo the rollback, so the "Update website" button for prices has no effect until then.

**In git:** the release should be one commit on top of `70e653d`.

```bash
git revert <commit of this release>
```

Then push to `main`. Do not rewrite history.

**One part only:**

| To undo | Restore from `70e653d` |
|---|---|
| Titles | `content/seoOverrides.ts`, `content/hi/seo.ts` |
| Headings of categories and three products | empty the lists in `content/pageHeadings.ts` |
| A guide | its file in `content/blog/posts` and `content/blog/posts-hi` |
| Length of time a price is shown | the three numbers in `lib/prices.ts` |

Run `npm test` after a partial undo: some tests check the new texts.

A rollback of the price part brings back "Sariya Rate Today" with a rate from 2 December. Update the price sheet first in that case.

No address, database, environment variable or DNS record was changed.
