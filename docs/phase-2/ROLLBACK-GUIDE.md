# Going back

Released on 28 December 2026 (India time). The version live before Phase 1 and Phase 2 is commit `70e653d`.

## Local restore points

On the owner's computer only:

- `refs/checkpoints/phase-1`: Phase 1 as it was tested
- `refs/checkpoints/phase-1-price-fixes`: the same with the price-date fixes, the start of Phase 2

To look at Phase 1 without touching anything: `git worktree add ../HM-phase1 refs/checkpoints/phase-1-price-fixes`.

## Two commits

Phase 1 and Phase 2 are separate commits, Phase 1 first, so Phase 2 can be taken back alone.

## Taking it back

1. **Fast**: Vercel > Deployments > the one of commit `70e653d` > Instant Rollback. Rebuild afterwards, because prices are read at build time.
2. **Clean**: `git revert` the Phase 2 commit and push. Phase 1 stays.

Customer data is not affected either way:

- Enquiries are in the Google Sheet and the mailbox, not in the website.
- The older code finds its columns by heading, so it goes on writing correctly into a sheet that has the new columns. The new ones stay empty.
- Quotation lists on visitors' phones are ignored by the older code and run out after 30 days.
- Old form links (`/contact#product=…`) work in both versions.

## One part only

| To switch off | Do this |
|---|---|
| Suggestions for a product | Empty its lists in `content/relatedProducts.ts` |
| A choice on a product page | Remove it in `content/enquirySpecs.ts` |
| The lead script | Delete it in Apps Script. The columns can stay |
| The quotation list in the header and phone bar | Remove `QuoteHost` in `app/[lang]/layout.tsx` and the count in `Navbar.tsx` and `MobileStickyCTA.tsx` |
| An event | Remove its `trackEvent` call. Nothing else depends on it |
