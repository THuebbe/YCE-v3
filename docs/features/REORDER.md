# Reorder from the supplier

Status: **FIRST STEP BUILT (2026-12-10), on a branch, not live.**

Agencies restock at their sign supplier (Victory Store) without leaving
YardCard Elite to go looking. Pitch line: the app points reorders back to
the supplier.

## Built
- My signs (Signs page, first tab): a "Running low?" bar with
  **Reorder from Victory**, opening Victory's yard card section in a new tab.
- Each owned sign has a **Reorder** link opening Victory's own search for it
  (letters and numbers search the sets; other signs search by name).
- Every link carries `utm_source=yardcardelite&utm_medium=app&utm_campaign=reorder`
  so the supplier can count visits from us.
- Front end only: no order is placed in our app, nothing is stored, no
  database change. Code: `src/features/inventory/reorder.ts`.

## Not yet
- Deep links to the exact product (needs the supplier's catalog/manifest).
- Low-stock prompts (we don't track a "low" level yet).
- Adding the shipped signs to stock automatically (pairs with SIGN-PACKAGES.md).
- Any referral or affiliate code: none agreed with Victory yet.
- Before merging to production: Victory's name appears to live agencies.
  Confirm Victory is fine with that.
