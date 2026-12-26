# Phone reminders: setup (no paid plan)

1. **Web push key.** Firebase console > Project settings > Cloud Messaging > Web configuration > Web Push certificates >
   **Generate key pair**. Paste the public key between the quotes of `EZ_VAPID_KEY` at the top of `js/push.js`,
   then run `./tools/bump-version.sh` (or raise the `?v=` number of `js/push.js` in `portal.html` by one).
2. **Secret.** GitHub repository > Settings > Secrets and variables > Actions. Check that `FIREBASE_SERVICE_ACCOUNT` exists.
   If not: Firebase console > Project settings > Service accounts > Generate new private key, and paste the whole file as the secret.
   Never upload that file to the repository.
3. **Upload** the project, including the hidden folder file `.github/workflows/share-reminders.yml`.
4. **Members** open Ezervest and tap **Turn on phone reminders** on the reminder card.
   iPhone: first Share > Add to Home Screen, then open Ezervest from that icon.
5. **Test.** GitHub > Actions > Share reminders > Run workflow.

Notes: GitHub may start a scheduled run some minutes late, and it pauses schedules in a public repository after 60 days
with no commits (re-enable it on the Actions tab). The amount remaining can be read on the phone's lock screen.
