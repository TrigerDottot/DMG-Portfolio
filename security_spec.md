# Security Specification — Portfolio & Admin CMS

## 1. Data Invariants
1. Only verified administrators (`tgfntng@gmail.com`, `ediego118@gmail.com`, or an existing `/admins/{uid}` document with `email_verified == true`) can create, update, or delete `blogPosts`, `portfolioProjects`, `siteSettings`, or read/manage `contactMessages`.
2. Visitors may create `contactMessages` only with `status == 'new'`, valid bounded string lengths, server `request.time` for `createdAt`, and strictly allowlisted keys. Visitors can never read, list, update, or delete `contactMessages` (preventing PII leaks).
3. Draft blog posts (`published == false`) are invisible to unauthenticated visitors in both `get` and `list` queries.
4. All document IDs (`postId`, `projectId`, `messageId`, `settingId`, `adminId`) must satisfy `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
5. All `createdAt` and `updatedAt` timestamps must match `request.time`, and `createdAt` / `authorId` / `ownerId` are immutable after creation.

## 2. Adversarial "Dirty Dozen" Payloads Blocked by Rules
1. Unauthenticated `create` on `blogPosts` -> `PERMISSION_DENIED`
2. Unverified-email admin spoof (`email_verified: false`) -> `PERMISSION_DENIED`
3. Visitor reading or listing `contactMessages` (PII harvest) -> `PERMISSION_DENIED`
4. Visitor creating `contactMessages` with `status: 'read'` or ghost key `isAdmin: true` -> `PERMISSION_DENIED`
5. Visitor creating `contactMessages` with 50KB `message` (resource exhaustion) -> `PERMISSION_DENIED`
6. Non-admin querying unpublished draft `blogPosts` -> `PERMISSION_DENIED`
7. Admin creating `blogPosts` with mismatched `authorId != request.auth.uid` -> `PERMISSION_DENIED`
8. Admin updating `blogPosts` while mutating immutable `createdAt` or `authorId` -> `PERMISSION_DENIED`
9. Client-supplied backdated `createdAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`
10. Oversized 2KB document ID injection on any path -> `PERMISSION_DENIED`
11. Shadow key injection (`extraField: "hack"`) on `siteSettings` or `portfolioProjects` -> `PERMISSION_DENIED`
12. Non-admin self-registering in `/admins/{uid}` -> `PERMISSION_DENIED`
