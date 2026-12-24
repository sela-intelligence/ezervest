# Meeting start & end polls (attendance percentage)

**Secretary** — new page *Start & end polls* (Secretariat menu):
1. Pick the meeting, tap **Set up start & end polls**.
2. When the meeting begins: confirm the start time, tap **Release start poll now**. It appears at the top of every member's Overview, with an inbox notice and an on-screen alert.
3. Towards the end: tap **Release end poll now**.
4. Set **Meeting ended at**, check or correct any member's joined/left time, tap **Save attendance & percentage**.

**Members** — one tap each. Start poll: "I am in the meeting". End poll: "I am still in the meeting" or "I had to leave earlier". The system stamps the time itself (server time, cannot be typed or back-dated) and the member is never shown it. Only the Secretary sees the times (East Africa Time). For "I had to leave earlier" the Secretary enters roughly when they left.

**Calculation** — attended % = (time between joined and left, limited to the meeting start–end) ÷ meeting length. Joining before the start counts from the start; leaving after the end counts to the end. Overall meeting attendance = average over all active members (absentees count 0%).

**Saved to** — the existing attendance register (each member's record reads e.g. `Present · 82% attended · Joined 20:10 EAT · Left 21:55 EAT · Meeting: …`) and `attendanceSummaries/{meetingId}` (full list + percentages).

**Deploy:** publish `firestore.rules` (new: attendancePolls, attendancePolls/answers, attendanceSummaries), then the site files.
