# Security Specification — Male Infertility First CMS Portal

## 1. Data Invariants
1. `/siteContent/{sectionId}` documents are strictly allowlisted to `home | understanding | ivf | choosing | costs | assistant`. They contain **zero PII** (no emails, phone numbers, or user profiles) so anonymous public visitors may read them cleanly to render the website.
2. Only a verified admin — either the bootstrapped owner (`request.auth.token.email_verified == true && request.auth.token.email == 'ajeetsharma389@gmail.com'`) or a UID present in `/admins/{request.auth.uid}` (with `email_verified == true`) — may create, update, or delete `/siteContent`, `/admins`, or `/cmsAuditLog` documents.
3. No user can self-assign admin privileges on `/admins/{uid}`.
4. `updatedBy`, `addedBy`, and `actorUid` must always equal `request.auth.uid`.
5. `updatedAt` and `createdAt` must always equal `request.time`.
6. `/cmsAuditLog/{entryId}` is append-only: updates and deletes are strictly forbidden.
7. Every write enforces strict `hasAll` + `hasOnly` key allowlists and string/map bounds.

## 2. The "Dirty Dozen" Rejected Payloads
1. **Anonymous write to `/siteContent/home`**: Denied (requires `isAdmin()`).
2. **Non-admin signed-in user writes to `/siteContent/home`**: Denied (requires `isOwnerAdmin()` or `/admins/{uid}`).
3. **Spoofed admin email with `email_verified: false`**: Denied (`email_verified == true` enforced).
4. **Shadow field injected into `/siteContent/home`** (e.g. `isVerified: true`): Denied (`hasOnly` check).
5. **Arbitrary section ID `/siteContent/../../secret` or `/siteContent/evil`**: Denied (`isValidSectionId`).
6. **Public read of `/admins/{uid}`**: Denied (admin-only collection).
7. **Non-admin creating their own `/admins/{uid}` record**: Denied (requires `isAdmin()`).
8. **Spoofed `updatedBy` UID not matching `request.auth.uid`**: Denied (identity integrity check).
9. **Client-forged `updatedAt` timestamp != `request.time`**: Denied (temporal integrity check).
10. **Invalid `version` type (string or negative integer) in `/siteContent`**: Denied (`isValidSiteContent`).
11. **Mutating or deleting an existing `/cmsAuditLog/{entryId}` entry**: Denied (`allow update, delete: if false`).
12. **Public listing of `/cmsAuditLog`**: Denied (admin-only `list`).
