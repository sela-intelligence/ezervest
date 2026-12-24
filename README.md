# Ezervest Digital Twin

Member portal and governance platform for Ezervest ("Building Generational Wealth"): digital Rules of Engagement (ROE) signing,
role-based workspaces (Member, CFO, Secretary, Auditor, CIO, Administrator), financial ledger with audit trail, meetings/voting,
and verifiable membership and shareholding certificates.

## Structure
- `index.html` – digital ROE signing form (8 pages, email + password sign-up)
- `portal.html` – authenticated member and officer portal (single-page app)
- `css/portal.css`, `js/*.js` – the portal's styles and code, split by role (see `EDITING_GUIDE.md`; `portal.html` is now only a small shell)
- `tools/screen-check/` – one-command check that photographs every portal screen and click-tests the menus before/after an edit
- `verify.html` – public certificate verification by 12-character code
- `documents/` – the eight approved governing PDFs (Version 1.0) linked from the application
- `firestore.rules` – Firestore security rules (never published as part of the website)
- `storage.rules` – Firebase Storage rules (meeting-minutes PDFs only)
- `firebase.json`, `.firebaserc` – Hosting (with security headers), Firestore and Storage configuration; project `ezervest-digital-roe-be93f`
- `tests/` – emulator tests for Firestore and Storage rules; `package.json` – `npm test`
- `CFO_GOVERNANCE_UPDATE.md`, `SECRETARY_WORKSPACE_UPDATE.md` – change notes; `DEPLOYMENT_GUIDE.md` – release procedure
- `DECISIONS_REQUIRED.md` – open governance and security decisions for the leadership team (not published)

## Run the rules tests (before every rules change)
```bash
npm install
npm test
```
This starts the Firestore and Storage emulators and runs every file in `tests/`. Do not publish rules that fail.

## Deploy
Rules first, then the website, in this order:
```bash
firebase deploy --only firestore:rules,storage
firebase deploy --only hosting
```
See `DEPLOYMENT_GUIDE.md` for the full checklist. Never publish `firestore.rules`, `storage.rules`, backups or exported member data on the website
(the Hosting ignore list excludes them).

## Before collecting real member data
- Have the Version 1.0 documents formally approved and reviewed by a Ugandan lawyer.
- Review the privacy notice and security controls before collecting real NINs.
- Members sign in with email and password; email verification is not required for members. The administrator account **must** have a verified email
  and strong authentication, because the rules and portal treat the verified administrator email as the sole administrator.
- In Firebase Console, restrict the API key to your website domain and add the domain under Authentication > Settings > Authorized domains.
- Never commit service-account keys, passwords or exported member data.

## GitHub
- `.github/workflows/test-rules.yml` runs the rules tests on every push and pull request.
- `.github/workflows/deploy.yml` is a manual, approval-gated deploy (rules first, then hosting). Add the `FIREBASE_SERVICE_ACCOUNT` secret and a `production` environment with reviewers before using it.
- Keep the repository **private**: it contains the Firebase web config, rules and governance documents.
- After the first `npm install`, commit the generated `package-lock.json`.

