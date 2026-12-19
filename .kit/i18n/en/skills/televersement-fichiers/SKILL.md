---
name: televersement-fichiers
description: Receive and serve files sent by users (profile photo, ID document, receipt, document, video) safely - size and count limits, allow-list of types checked against the real content, renaming, private storage outside the public folder (S3, R2, Supabase Storage, Firebase Storage) with signed URLs, image re-encoding, antivirus scanning, access rights and downloads. Use when adding or reviewing file uploads in a web or mobile app.
---

# File uploads

## The principle
A file sent by a user is **an untrusted input several megabytes long**: it can overload the server, pretend to be an image, carry a script, overwrite another file or expose other users' documents. Golden rule (OWASP File Upload Cheat Sheet): **limit, verify, rename, isolate, control access**.

## The rules
1. **Size limit** on the server (and in the client for comfort): per file, per request and in number of files. Multer has **no limit by default** (`limits.fileSize` is infinite); formidable, busboy or the proxy (Nginx `client_max_body_size`) must be set too (rule **DUR009**). For images, also limit the **pixel count** ("pixel flood", OWASP ASVS 5.0).
2. **Allow-list of types** (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`…), never a deny-list. Check **the real content** (binary signature with `file-type` or `libmagic`), not the extension or the `Content-Type` sent by the client. Refuse SVG and HTML unless essential (they can carry script).
3. **Rename**: random name (`crypto.randomUUID()`) + extension derived from the verified type; keep the original name only as cleaned, truncated metadata. Never build a path from the supplied name (directory traversal `../`).
4. **Store outside the public folder**: **private** object storage (S3, Cloudflare R2, Supabase Storage, Firebase Storage, Google Cloud Storage) or a folder that is not served. Never in `public/`, `static/` or an `uploads/` folder served as is (rule **DUR007**).
5. **Direct upload to storage with a signed URL** (presigned URL) for large files: the server checks the user, fixes the maximum size and type in the signature, with a **short expiry** (a few minutes); then it **confirms** the file (size, real type) before using it.
6. **Re-encode images** (sharp, Pillow, an up-to-date ImageMagick): removes hidden data, EXIF metadata (GPS location!) and neutralises booby-trapped files; generate thumbnails at the same time.
7. **Antivirus** for documents shared between users (ClamAV, the storage provider's service); file quarantined until the scan finishes.
8. **Download access control**: check on the server that the user may see **this** file (owner, team member), then return a short signed URL. Unguessable ids do not replace this check. Supabase/Firebase storage rules written and tested (`securite-par-technologie`).
9. **Serve safely**: `Content-Disposition: attachment` for documents, `X-Content-Type-Options: nosniff`, MIME type from the verification; ideally a **separate domain** for user files.
10. **Only signed-in users** upload files, with **rate limiting** and a per-account quota; log refusals (forbidden type, size exceeded).
11. **Personal data**: an ID document or medical document is sensitive data: encryption at rest, defined retention period, real deletion (see `database-data-protection`).

## Mobile
Compress and resize **before** sending (slow network, limited data plan), show progress, allow resume or cancel, upload videos in the background. Ask for photo access when the user taps "Add a photo", with a sentence explaining why.

Example code (limited Multer, real type check, sharp, S3/R2 signed URL, Supabase Storage): [references/exemples.md](references/exemples.md).

## Verify
- `node .kit/kit.mjs scan`: rules DUR007, DUR008 and DUR009.
- Tests: oversized file refused (413); `.exe` renamed `.jpg` refused; image with EXIF GPS → metadata removed; name `../../etc/passwd` has no effect; user B cannot download A's file (403); expired signed URL refused.

## Limits
Storage providers' quotas, prices and APIs change: check their documentation. Agents do not create buckets or keys with a provider: the user does it and stores the keys in the server's environment variables.
