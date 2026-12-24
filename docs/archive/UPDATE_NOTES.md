# Apply these files over your project

Copy everything in this folder over your project (same paths). Then:

## Remove or archive these old files (no longer used; the portal never loaded them)
- `admin.js`
- `core.js`
- `css/brand.css`
- `js/prodev.rules.test.js`
- `member.js`
- `nowpay.js`
- `shared.js`
- `state.js`

(`prodev.rules.test.js` in the root is replaced by the newer version in this package; the old `js/prodev.rules.test.js` is deleted.)
Optional: keep the removed files in an `_archive/` folder instead of deleting; `firebase.json` already ignores `_archive/**`.

## Then
`npm test`, then `firebase deploy --only firestore:rules,storage`, then `firebase deploy --only hosting`.
Message alerts with the portal closed: see `PUSH_SETUP.md` (extra steps: VAPID key, `firebase deploy --only functions`).
