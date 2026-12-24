# Ezervest portal update — 2 December 2026

## Changes made

- Added/strengthened the `nextOfKin/{uid}` Firestore rule. Active members can create or update only their own record; members can read their own record; administrators can read records; deletes remain denied. The rule validates the four fields written by `portal.html` and requires the server timestamp.
- Updated Next of Kin saving so it validates input, disables the save button while the write is in progress, reports success immediately after Firestore confirms the write, and updates the local page state without reloading every portal collection.
- Changed portal navigation controls to use one navigation function, render the selected page immediately, and return the viewport to the top.
- Changed initial portal loading so the shell and first page render as soon as the member record is available, while independent portal data requests load concurrently in the background. This avoids holding the first display until every collection has responded.
- Parallelised the independent Firestore reads used by portal refresh. This reduces serial network waiting during data refreshes and actions that refresh the portal.

## Deployment

1. Replace the repository's `portal.html` and `firestore.rules` with these updated files.
2. Publish the website files to Firebase Hosting / GitHub Pages as appropriate for the project's existing deployment setup.
3. Deploy Firestore rules to the correct Firebase project (`ezervest-digital-roe-be93f`):

   ```bash
   firebase use ezervest-digital-roe-be93f
   firebase deploy --only firestore:rules
   ```

4. Confirm the Firebase Console Rules tab shows the deployed `nextOfKin` match block before testing the form.

## Important access condition

The Next of Kin write rule requires the signed-in member's `members/{uid}` document to have `status: "active"`. A pending or suspended member will still be denied, by design.

## Validation performed

- Extracted the inline JavaScript from `portal.html` and ran `node --check`; syntax check passed.
- Reviewed the rule placement before the final deny-all catch-all rule.
- A live Firebase deployment and authenticated end-to-end browser test were not performed from this environment. The rules must still be deployed to Firebase for the live form to work.
