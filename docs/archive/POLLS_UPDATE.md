# Member polls (constitutional amendment and leadership)

## For officers (Administrator, CFO, Secretary, Investment Officer)
1. Open **Polls & elections** in the menu (or Voting & motions > **Set up polls**).
2. Pick the poll type.
   - **Constitutional amendment:** choose the governing document, the majority needed (check the Constitution first), and write the exact proposed wording and reason.
   - **Leadership election:** enter the office and 2 to 12 candidates.
3. Optionally set when voting closes (East Africa Time). Voting stops automatically at that time; you still close the poll to record the result.
4. **Preview** it, then **Save as draft** (members cannot see drafts) or **Release to members**. After release the poll cannot be edited.
5. Watch turnout on the same page. When voting is finished press **Close poll and record result**. Only the officer who created the poll, or the Administrator, can close it.
6. Download the result as CSV. For a passed amendment the Administrator sees a ready-made line to cite in **Edit governing documents**.

## For members
Voting & motions > **Polls**. Read the poll, choose, confirm. One vote per poll, final. Results appear once the poll is closed.

## Rules the portal applies
- Quorum: more than half of registered members have voted.
- Amendment passes: more than half (or two-thirds, as set) of For + Against, with quorum. Abstentions are not valid votes.
- Leadership: most votes wins with quorum. A tie declares no winner; run the poll again.
- Auditors and the Administrator observe and do not vote.

## Things to decide (see also DECISIONS_REQUIRED.md)
- The quorum and majority rules above are the same pilot rules used for meeting motions. Confirm they are valid for amendments and elections under the Constitution before relying on results.
- Ballots are stored per member. Members cannot see each other's votes, but the officers who count them (poll makers and the Auditor) can read individual ballots in the database. If leadership votes must be fully secret even from officers, that needs a different design.
- Results are counted in the closing officer's browser and stored, the same way meeting motions work.

## Deploy
Rules first: `firebase deploy --only firestore:rules`, then hosting. Run `npm test` (emulator) before deploying.
