# Restore member access — 6 December 2026

## The problem
An account that could sign in but had no member record (for example one whose record was removed) hit a dead-end screen: "Could not load the portal: Missing or insufficient permissions (step: creating your member record)".

## What happens now
1. **The locked-out person** sees "Your access request has been sent to the Administrator" (with "Check again" and "Sign out"). Their sign-in leaves ONE request in the new `accessRequests` collection (their name and lock period from their sign-up form, their email, status "waiting"). If the Administrator declined it earlier, they see "not approved" instead.
2. **The Administrator** opens **Restore member access** (Members dashboard, and the Officer tools menu). Each request shows the name, email, when it was made, and a warning listing any member already in the list with the same name (with their membership number and email) so the same person is not registered twice.
3. The Administrator can enter the person's **existing membership number** (for example EZV-006; optional), pick the lock period, and tap **Restore access**. The portal creates the member record as an **active ordinary member** and removes the request. If the number is already used by another member it is refused. If the number is higher than the stored counter the counter is moved up.
4. **Decline** marks the request declined (the person is told it was not approved); **Remove request** lets that account ask again.
5. Because payments, shares and certificates are keyed by the account ID, a restored account sees its earlier records again straight away. Roles other than member are set afterwards with the existing admin tools.

## Safety
- Only the verified administrative email can restore, decline or remove (enforced in `firestore.rules`, not just on screen).
- A restored record can only be role "member", status "active"; members cannot create records for anyone else; the old self-registration (pending) path is unchanged.
- Nobody can read another person's request.

## Files
`js/restore.js` (new), `js/state.js`, `js/core.js` (route, menu), `js/hub.js` (Members dashboard link), `portal.html` (loads restore.js; version bumps), `firestore.rules` (administrator-created member record; `accessRequests`), `restore.rules.test.js` (new).

## Deploy
Publish `firestore.rules` FIRST (the request cannot be saved without it), then upload the site files. Locked-out people tap "Check again" after the Administrator restores them.

## Verification
Logic tested with stubbed Firebase (request written, restore batch contents, duplicate number refused, decline, non-admin blocked); every changed script passes `node --check`; rules brackets balance. Not run: Firebase emulator rules tests (`npm test`), live restore, on-device layout.
