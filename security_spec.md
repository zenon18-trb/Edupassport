# EduPassport Firestore Security Specification

## 1. Data Invariants
- Every document in `/transition_profiles/{profileId}` MUST belong to a verified authenticated user (`request.auth != null && request.auth.token.email_verified == true`) whose `uid` strictly matches `ownerId`.
- `profileId` MUST match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` MUST equal `request.time`.
- All strings and arrays have explicit upper bounds matching `firebase-blueprint.json` (`studentName <= 120`, `gradeAndSubject <= 120`, `sourceBoard <= 160`, `destinationBoard <= 160`, `studentSummary <= 2000`, `teacherNotes <= 2000`, `bridgeFirstStep <= 1000`, `estimatedBridgeTime <= 120`, `evidenceFound.size() <= 30`, `needsVerification.size() <= 30`, `diagnosticQuiz.size() <= 10`, `gapDecisions.size() <= 30`).
- Once `status` reaches `'Approved by Teacher'`, teachers may only update `teacherNotes`, `gapDecisions`, `diagnosticQuiz`, and `updatedAt`, or may not regress `status` back to `'Draft Review'`.

## 2. Adversarial Payloads ("Dirty Dozen" Scenarios Tested Against Rules)
1. Unauthenticated `get` / `list` / `create` on `/transition_profiles/p1` -> DENIED.
2. Authenticated user with `email_verified == false` attempting `create` -> DENIED.
3. User A creating a profile with `ownerId: "user_B"` -> DENIED.
4. User A listing `/transition_profiles` without `where('ownerId', '==', userA)` -> DENIED (`allow list` requires `resource.data.ownerId == request.auth.uid`).
5. User A reading User B's document `/transition_profiles/p_of_B` -> DENIED.
6. Client injecting a shadow/ghost field (`isAdmin: true` or `extraField: 123`) -> DENIED (`hasOnly`).
7. Client forging `createdAt` or `updatedAt` with a client timestamp instead of `serverTimestamp()` (`request.time`) -> DENIED.
8. Client injecting an oversized 10KB `studentName` or oversized `profileId` -> DENIED (`isValidId` & `.size() <= 120`).
9. Client setting invalid `status: "AutoApproved"` -> DENIED.
10. Client mutating `ownerId` or `createdAt` during an `update` -> DENIED.
11. Client regressing `status` from `'Approved by Teacher'` back to `'Draft Review'` -> DENIED.
12. Client writing an unbounded `evidenceFound` array (> 30 items) or invalid array element -> DENIED.
