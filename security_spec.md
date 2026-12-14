# Firestore Security Specification — Amanah Saais Author Studio

## 1. Data Invariants
1. **Default Deny**: All unmatched paths are explicitly denied (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin Gate**: Only verified users (`request.auth.token.email_verified == true`) matching the bootstrapped admin (`adebisivictor39@gmail.com`), possessing a document in `/admins/{request.auth.uid}`, or matching an authorized lowercase email in `/adminInvites/{request.auth.token.email.lower()}` can create, update, or delete `books`, `podcasts`, `blogPosts`, `discounts`, `settings`, `adminInvites`, or read/manage `inquiries`.
3. **Draft & Inactive Isolation**: Public visitors can only read `books` where `published == true`, `podcasts` where `published == true`, `blogPosts` where `published == true`, `discounts` where `active == true`, and `settings/store`. Unpublished drafts and inactive promo codes are admin-only.
4. **Strict PII Isolation**: `/inquiries/{inquiryId}` contains sender emails and messages, and `/adminInvites/{adminEmail}` contains collaborator emails. Public users may only `create` a new inquiry with `status == 'new'` and server-validated `createdAt == request.time`. Public `get`, `list`, `update`, and `delete` on inquiries are strictly denied. On `/adminInvites/{adminEmail}`, non-admin verified users may only `get` their own exact email document to check membership—listing or reading other admins' emails is strictly denied.
5. **Immutable Timestamps & Schema Boundaries**: Every write validates exact allowed keys (`hasAll` + `hasOnly`), string length ceilings, safe numeric ranges (e.g. discount 0–95%, NGN price 0–10,000,000), safe URL prefixes (`/` or `http://` or `https://`), ID regex (`^[a-zA-Z0-9_\-]+$`), email key regex, and `request.time` timestamps.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Caller with `email: "adebisivictor39@gmail.com"` (or an invited client email) and `email_verified: false` attempts to write `/books/book-one` or `/blogPosts/post-1` -> **MUST DENY**.
2. **Public Draft Leak**: Unauthenticated user queries `/books`, `/podcasts`, or `/blogPosts` without `published == true` or gets an unpublished draft (`published: false`) -> **MUST DENY**.
3. **Shadow Field Injection**: Admin sends valid book or blogPost payload plus ghost field `isFeaturedHack: true` -> **MUST DENY** (`hasOnly` rejection).
4. **Discount Percentage Overflow**: Admin submits `discountPercent: 150` or `-10` on `/books/book-one` -> **MUST DENY**.
5. **XSS Scheme Injection in Cover/Checkout/Blog URL**: Admin or attacker attempts `image: "javascript:alert(1)"` or `externalUrl: "data:text/html,..."` -> **MUST DENY**.
6. **Document ID Poisoning**: Request targeting `/blogPosts/../../../admin` or a 200-char junk ID -> **MUST DENY** (`isValidId` check).
7. **Client Timestamp Forgery**: Payload passes backdated `createdAt` instead of `request.time` -> **MUST DENY**.
8. **Immortal Field Mutation**: Update attempts to overwrite `createdAt` or `id` on an existing book, blog post, or inquiry -> **MUST DENY**.
9. **PII Inquiry & Admin Invite Scraping**: Authenticated non-admin attempts `get` or `list` on `/inquiries`, or `list`/cross-email `get` on `/adminInvites` -> **MUST DENY**.
10. **Inquiry Status Tampering on Create**: Public user submits inquiry with `status: "replied"` instead of `"new"` -> **MUST DENY**.
11. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempts to create `/admins/{theirUid}` or `/adminInvites/{theirEmail}` -> **MUST DENY**.
12. **Denial-of-Wallet Oversized String**: Public contact submission sends a 100KB `message` (> 3000 chars) or blog post exceeds 15,000 chars -> **MUST DENY**.
