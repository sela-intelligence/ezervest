# Offline access — 6 December 2026

## What members get
- After the portal has been opened once online, it opens with no connection (no more "Ezervest is having trouble starting" screen).
- Signed-in members see the information last saved on their device. A "You are offline" notice shows at the top; when the connection returns it disappears and the data refreshes by itself.
- Saving is refused immediately while offline with the message "You are offline. Reconnect to the internet, then try again." (instead of hanging on "Sending…").

## How it works
- `firebase-messaging-sw.js`: now also the offline service worker. It stores portal.html, index.html, every script/style in portal.html, the logo and icons, and the Firebase and ExcelJS libraries on the device. portal.html is fetched fresh when online (cached copy used if the network is down or slow). Firebase data, sign-in and storage calls are never intercepted. Push-alert code is unchanged (wrapped so a failure there cannot stop offline mode).
- `js/offline.js` (new): registers the worker, serves Firestore reads from the cache while offline, refuses writes while offline, shows the notice, resyncs on reconnect.
- `js/state.js`: turns on Firestore's on-device cache (`enablePersistence`) and shows a clearer message if a device is offline before it has ever opened the portal online.
- `portal.html`: loads `js/offline.js`; `state.js` version bumped to 19.

## Limits
- A device must open the portal and sign in once while online before offline use works. Data shown is what that device last loaded.
- Profile photos and other Firebase Storage files are not stored for offline use.
- Data in the on-device cache stays on the device after sign-out (shared phones).

## Deploy
Upload `firebase-messaging-sw.js` to the site root (same folder as portal.html), plus `js/offline.js`, `js/state.js`, `portal.html`. No change to `firestore.rules`. Members get it on their next online visit (the new worker installs, then takes over).
- To release future changes, bump the `?v=` numbers in portal.html as usual. To force every device to rebuild its stored copy, change `EZ_CACHE` (for example to `ez-offline-v2`) in `firebase-messaging-sw.js`.

## Verification
Tested in Chromium with stubbed Firebase libraries: first load installs the worker and stores 36 files; with the network switched off the page and all scripts load from the device, the notice shows, reads use the cache, writes are refused, and everything returns to normal when back online. Not run: real Firebase sign-in and data offline on a phone.
