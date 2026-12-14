# Security Specification - SIKEPO

## 1. Data Invariants
1. Setiap dokumen `TeacherProfile` pada `/users/{userId}` hanya boleh dibaca, dibuat, diperbarui, atau dihapus oleh pemilik sah (`request.auth.uid == userId`) dengan email terverifikasi.
2. Setiap `ReportPeriod` pada `/users/{userId}/periods/{periodId}` wajib memiliki `ownerId == userId` dan merujuk ke dokumen induk `/users/{userId}` yang ada.
3. Setiap `SikepoReport` pada `/users/{userId}/periods/{periodId}/reports/{reportKey}` wajib memiliki `ownerId == userId`, `reportKey` valid (salah satu dari 7 modul), serta `periods/{periodId}` induk harus eksis.
4. Field `createdAt`, `updatedAt` wajib berupa `request.time`; `ownerId`, `uid`, `reportKey`, dan `createdAt` bersifat immutable setelah dibuat.
5. Semua field string dibatasi panjangnya untuk mencegah Resource Poisoning / Denial of Wallet, dan field tak dikenal ditolak melalui `hasOnly`.

## 2. Dirty Dozen Attack Vectors (Must Yield PERMISSION_DENIED)
1. Unauthenticated read on `/users/{uid}`.
2. Cross-user read/list on `/users/{otherUid}/periods`.
3. Identity spoofing on create: `uid` or `ownerId` set to another user's UID.
4. Shadow field injection (`isAdmin: true`, `ghostField: 1`) on `TeacherProfile` or `SikepoReport`.
5. Unverified email write (`email_verified == false`).
6. Path variable poisoning (`periodId` > 128 chars or containing invalid symbols).
7. Orphaned `SikepoReport` create when parent `periods/{periodId}` does not exist.
8. Client-spoofed `createdAt` or `updatedAt` timestamp not equal to `request.time`.
9. Mutating immutable `ownerId` or `createdAt` on `update`.
10. Invalid `reportKey` outside the 7 SIKEPO modules.
11. Resource poisoning: `namaSekolah` > 180 chars or `completionPercent` > 100.
12. Blanket `list` query on `/users` collection.
