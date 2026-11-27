# Handoff audit frontend — 27 November 2026

## Hasil sesi

Dokumentasi perbandingan PRD lama, notulen baru dan kode telah dibuat. **Tidak ada implementasi fitur atau perubahan source aplikasi pada sesi audit.**

- Snapshot frontend `7f057b1`; backend `91afc6c`.
- [Audit F01..F13](../plans/2026-11-27-prd-gap-analysis.md).
- [Plan F00..F09](../plans/2026-11-27-implementation-plan.md).
- Backend pasangan: `../../../web-backend/docs/handoffs/2026-11-27-audit-handoff.md`.
- PRD root `PRD_WEB_DASHBOARD.md` tidak diubah; label 100% implemented/live harus dibaca sebagai klaim historis, bukan kesimpulan audit.

## Langkah berikutnya

1. Sepakati D01..04 backend: role ADMIN/SUPERADMIN, identitas/multi-role/org, field/dokumen pengelola dan create/publish/kanal surveyor.
2. F00/F01: kontrak dan regression tests. Register tree, user verify, membership, evidence dan password memiliki mismatch yang tidak ditangkap typecheck lokal.
3. F02: backend-driven capabilities, neutral onboarding untuk akun baru, dukung ADMIN, fail-closed unknown role, transisi surveyor-only ke mobile.
4. F03/F04 bersama BE-02: registrasi common data → pengajuan → revisi/approve → grant owner.
5. F05 bersama BE-03: create pohon owner/admin dengan scope sah; jangan membuka create bagi adopter atau menggunakan koordinat contoh sebagai fallback.

## Titik kode penting

| File | Catatan |
|---|---|
| `src/views/Register.tsx` | accountType tidak dikirim; organisasi digabung ke nama; belum ada pengajuan pengelola |
| `src/libs/apiClient.ts` | payload mismatch, error hanya string, meta list dibuang, fallback assignment salah; retry perlu key stabil |
| `src/libs/rbacConfig.ts` | tanpa ADMIN, unknown → ADOPTER, workspace surveyor, demo switch akun seed bukan role grants |
| `src/middleware.ts` | verifikasi backend `/me` nyata; allowlist role belum mendukung ADMIN/neutral onboarding |
| `src/components/layout/shared/RoleRouteGuard.tsx` | selaraskan dengan capabilities dan middleware baru |
| `src/app/(dashboard)/trees/page.tsx` | default koordinat/measurement dan payload tree belum sesuai backend; pisahkan create/review/publish |
| `src/app/(dashboard)/{users,calendar,adoptions,surveys}/page.tsx` | contract/state/scope dan error handling perlu regression |

## Bukti test

```bash
npm run test:dashboard
npx tsc --noEmit --incremental false
```

Hasil: **7 tests lulus**, typecheck lulus. Backend: 7 suites/36 tests, typecheck lulus. Warning npm project config/pnpm dan Node deprecation ada, bukan failure.

Belum dilakukan: browser E2E, screenshot/visual/a11y QA, live S3/payment, lint/build produksi, deployed-site checks, mobile/device tests. Jangan menulis fitur lengkap atau production-ready hanya dari hasil unit tests ini.

## Lingkungan dan safety

- Frontend working tree bersih saat awal audit. Backend memiliki perubahan lokal compose/lockfile sebelum audit; jangan revert.
- `.env.local` sudah ada dan tidak diubah/disalin ke docs. Jangan commit token/secret.
- DB lokal sebelumnya disiapkan di host port 5434; backend API default 3000 dan frontend dev script 3001. Ini catatan setup, bukan jaminan server dev sedang berjalan.
- Repo mobile tidak ada di workspace; jangan membuat repo mobile baru atau mengklaim implementasinya dinilai tanpa permintaan terpisah.
- Shared PRD ada di workspace `docs/`, bukan di dalam masing-masing repo; pastikan tim lintas repo dapat mengakses baseline yang sama.

## Gate serah-terima berikutnya

Update task IDs, changed files, kontrak backend, keputusan produk, test evidence aktual, known failure/blocker dan rollout notes. Semua backlog pada plan masih unchecked sampai implementasi dan acceptance-nya terbukti.
