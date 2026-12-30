# NEOSUPP Firestore Security Specification

## 1. Data Invariants
1. **Identity Isolation**: Every document in `/users/{userId}`, `/users/{userId}/private/info`, `/users/{userId}/cart/{itemId}`, `/orders/{orderId}`, and `/orders/{orderId}/items/{itemId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid` matches `userId`.
2. **PII Isolation**: Email, phone, delivery address, city, and Google Maps link live exclusively in `/users/{userId}/private/info` and can never be read or listed by any user other than `{userId}`.
3. **Master Gate Relational Sync**: Cart items require their parent `/users/{userId}` document to exist and belong to `request.auth.uid`. Order items require their parent `/orders/{orderId}` document to exist (via `existsAfter` / `getAfter` during batched creation or `get` on read) and belong to `request.auth.uid`.
4. **Strict Schemas & Shadow Field Prevention**: Every `create` enforces `hasAll` + `hasOnly` with exact type, range, and length bounds matching `firebase-blueprint.json`. Every `update` wraps with `isValid[Entity](incoming())`, uses `affectedKeys().hasOnly(...)`, preserves immutable fields (`userId`, `createdAt`, `orderNumber`), and verifies `updatedAt == request.time`.
5. **Terminal State Locking**: Orders are created strictly with `status == 'pending'`. Customers may only transition a `pending` order to `'cancelled'`. Once `'confirmed'` or `'cancelled'`, no further client updates are permitted. Order line items are immutable after creation.
6. **Secure List Queries**: No blanket `isSignedIn()` lists. `/users` and `/users/{userId}/private` forbid listing. `/users/{userId}/cart` and `/orders` enforce `existing().userId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated read of `/users/userA`** — missing `request.auth`.
2. **Cross-user PII read of `/users/userA/private/info` by `userB`** — fails `isOwner(userId)`.
3. **Unverified email write to `/users/userA`** (`email_verified: false`) — fails `isVerified()`.
4. **Identity spoofing on cart create** (`userId: "userA"` written by `userB`) — fails `incoming().userId == request.auth.uid`.
5. **Shadow field injection on profile create** (`{ userId, displayName, createdAt, updatedAt, role: "admin" }`) — fails `hasOnly`.
6. **ID poisoning on order create** (`orderId` of 200 characters or containing spaces/slashes) — fails `isValidId(orderId)`.
7. **Value poisoning on cart quantity** (`quantity: 99999` or `quantity: "2"`) — fails `is int && >= 1 && <= 99`.
8. **Forged client timestamp** (`createdAt: Timestamp(2020-01-01)`) — fails `incoming().createdAt == request.time`.
9. **State shortcutting on order create** (`status: "confirmed"`) — fails `incoming().status == 'pending'`.
10. **Terminal state mutation on cancelled order** (`status: "pending"` after `"cancelled"`) — fails `existing().status == 'pending'`.
11. **Orphaned order item create** (parent `/orders/nonexistent` missing) — fails `existsAfter(/databases/$(database)/documents/orders/$(orderId))`.
12. **Blanket list query on `/orders`** (query without `where('userId', '==', uid)`) — fails `existing().userId == request.auth.uid`.
