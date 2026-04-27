# Security Spec

## Data Invariants
1. A `prompt` cannot exist without a valid `userId` that belongs to the user creating it.
2. A user can only access their own prompts across all operations (read, create, update, delete).
3. The `createdAt` field must exactly match the server timestamp (`request.time`) on creation.
4. The `updatedAt` field must exactly match the server timestamp on update.
5. PII limits: Only standard text (no PII intended here) but must follow strictly defined schema keys constraints.

## The "Dirty Dozen" Payloads
1. **Identity Spoofing (Create)**: Payload with `userId` of another user.
2. **Missing Required Fields**: Payload missing `userId` or `title`.
3. **Invalid Field Type**: `title` set as a number or list.
4. **Extra Fields (Shadow Update Test)**: Payload containing a ghost field like `isAdmin: true`.
5. **Size Violation**: `lyrics` string exceeds 20000 characters.
6. **Timestamp Spoofing**: `createdAt` set to a future or past date instead of `request.time`.
7. **Cross-User Read**: Attempting to read a `prompt` owned by `user_B` while authenticated as `user_A`.
8. **Cross-User Update**: Attempting to update a `prompt` owned by `user_B` while authenticated as `user_A`.
9. **Cross-User Delete**: Attempting to delete a `prompt` owned by `user_B` while authenticated as `user_A`.
10. **Immutable Field Update**: Attempting to change `userId` or `createdAt` during an update.
11. **ID Poisoning**: Document ID containing invalid characters (e.g., `invalid/id`).
12. **Unauthenticated Access**: Attempting any operation without being signed in.

## Test Runner
See `firestore.rules.test.ts` (to be written).
