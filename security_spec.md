# LearnLink Pro Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` contains `email` and `whatsappContact`. Only `isOwner(userId)` or `isAdmin()` may `get` a user profile; only `isAdmin()` may `list` `/users`.
2. **Zero Self-Approval Escalation**: A non-admin user creating `/users/{userId}` MUST only set `status == 'pending'` unless their verified normalized email exists in `/preapprovals/{emailKey}` (verified server-side via `exists()`). Non-admin users can NEVER update `status`, `uid`, `email`, or `createdAt`.
3. **Verified Identity Mandate**: All non-public writes and admin privilege checks enforce `request.auth.token.email_verified == true`.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `email`, and `createdAt` are immutable after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Pre-Approval Strict Scoping**: Only `isAdmin()` can list, create, update, or delete `/preapprovals/{emailKey}`. A signed-in verified user may only `get` the exact document whose `{emailKey}` equals their own normalized verified email key.
6. **Path ID & Payload Bounds**: Every document ID on single-doc operations matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/number field has strict type and upper/lower size bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Approval on Create**: Regular user creates `/users/{myUid}` with `{ status: "approved" }` without a matching `/preapprovals/{myEmailKey}` doc.
2. **Role/Status Escalation on Update**: Regular user updates `/users/{myUid}` with `{ status: "approved", updatedAt: serverTimestamp() }`.
3. **Shadow Ghost Field Injection**: Regular user creates or updates `/users/{myUid}` adding `{ isAdmin: true }` or `{ tier: "vip" }`.
4. **Cross-User PII Read**: Authenticated user A calls `getDoc(/users/{userB})`.
5. **Users Collection Scraping**: Regular user calls `getDocs(/users)` to scrape emails and WhatsApp numbers.
6. **Spoofed Admin Email (Unverified)**: User signs in with `PsWilliamh@gmail.com` where `email_verified == false` and tries to list `/users` or write `/preapprovals`.
7. **UID Spoofing on Create**: User A tries to create `/users/{userA}` with `uid: "userB"` or `/users/{userB}` with `uid: "userA"`.
8. **Backdated Timestamp Spoofing**: User creates `/users/{myUid}` with `createdAt: new Date("2020-01-01")` instead of `serverTimestamp()`.
9. **Oversized Denial-of-Wallet String**: User updates `requestNote` with a 5,000-character string (`> 400` limit).
10. **Invalid Document ID Injection**: User attempts `getDoc(/users/bad..id$with%chars)` or 300-char ID.
11. **Unauthorized Preapproval Creation**: Regular user attempts to create `/preapprovals/{myEmailKey}` to pre-approve themselves.
12. **Type Poisoning on Allowed Update Field**: Regular user updates `xpTotal` to `"999999"` (string) or `-50` (negative int) or `999999999` (out of range).
