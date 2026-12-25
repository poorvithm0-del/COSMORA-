# COSMORA Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`favorites`, `history`, `quizProgress`) is readable, listable, writable, and deletable exclusively by `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true` for writes).
2. **No Shadow Fields**: Creates use `keys().hasAll(...) && keys().hasOnly(...)`; updates use `affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`.
3. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` / `completedAt` are immutable after creation. All server timestamps must equal `request.time`.
4. **Bounded Lengths & Types**: Every string enforces `.size()` limits matching `firebase-blueprint.json`; IDs match `^[a-zA-Z0-9_\\-]+$`.
5. **PII Isolation**: User email is stored inside `/users/{userId}` which has zero public or cross-user read access.

## 2. Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. Cross-user profile read by another signed-in user.
2. Profile create with `uid` not matching `request.auth.uid`.
3. Profile create with unverified email token.
4. Profile create with shadow field `{ isAdmin: true }`.
5. Profile update mutating `uid` or `createdAt`.
6. Profile update with `displayName` exceeding 100 chars.
7. Favorite create with invalid `missionId` containing spaces/slashes.
8. Favorite create with spoofed `ownerId`.
9. Favorite create with client-forged timestamp (not `request.time`).
10. History list query executed by a different user.
11. Quiz progress update with `bestScore` exceeding `totalQuestions` or negative.
12. Quiz progress update changing `quizId` or `ownerId`.
