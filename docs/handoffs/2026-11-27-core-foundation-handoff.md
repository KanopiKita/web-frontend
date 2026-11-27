# Handoff implementasi fondasi web — 27 November 2026

## Status

**Sebagian F01/F02/F03/F05 diimplementasikan**, bukan seluruh delivery produk. Plan checklist sudah diperbarui; audit dan handoff audit dipertahankan sebagai snapshot sebelum perubahan.

### Yang berubah

- Registrasi common data memakai `/auth/register`; selector role palsu dan nama organisasi yang digabung ke nama dihapus. Consent awal tidak tercentang. Akun baru belum otomatis menjadi adopter/pengelola.
- Middleware mengenali ADMIN tanpa menaikkan menjadi SUPERADMIN; common account dan Surveyor web diarahkan ke profil/about. Halaman profil menjelaskan status akun umum/mobile access.
- Role/capabilities hook memuat `/me`, tidak mempercayai localStorage user/custom event sebagai grant; profile request lama tidak boleh menimpa hasil sesi yang lebih baru.
- `ApiError` menyimpan status/code/details/requestId; `apiListRequest` baru mempertahankan pagination meta tanpa mematahkan `apiRequest` legacy. Migrasi semua list UI ke metadata server masih backlog.
- Retry 401 mempertahankan mutation key. Registrasi tree memakai fingerprint input + client_uuid stabil untuk retry; perubahan input menjadi aksi/key baru.
- Perbaikan contract verify user/membership role_id/evidence checksum/provenance/submission_id; admin assignment/area API tidak lagi mempunyai fallback tersembunyi yang menelan semua error.
- Tree form: scoped lahan, koordinat/akurasi wajib (termasuk decimal dan nol yang valid), tanpa default koordinat palsu/DBH/height/tree_code yang tidak disimpan. Hasil ditampilkan sebagai kandidat menunggu review.
- Tree create/read/review dipisahkan; owner create capability tidak memberi publish. Tombol manual RESERVED/ADOPTED dihapus, backend juga menolak.
- Membership UI mengambil role ID dari katalog. Edit profil sendiri memakai PATCH /me. Field password dinonaktifkan karena endpoint security belum ada.
- Calendar menggunakan data scoped dan hanya surveyor aktif; tidak memakai user sembarang sebagai fallback assignee. Backend mengikat template published/version saat assignment dibuat.

## Verifikasi

| Command | Hasil |
|---|---|
| `npm run test:dashboard` | 17 tests lulus |
| `npx tsc --noEmit --incremental false` | Lulus |
| `npm run build` | Lulus production compilation/build |
| Backend pasangan | 36 unit tests + 17 HTTP/PostGIS integration tests, typecheck dan build lulus |

Warning existing: npm mengabaikan beberapa config pnpm, Node module.register deprecated, dan Next menyarankan middleware → proxy. Tidak dimigrasikan sekaligus agar perubahan auth tetap terfokus.

**Belum dilakukan:** browser UI E2E/visual/a11y, Android/iOS, real storage upload, sandbox payment dan deploy/restart server. Build bukan bukti seluruh journey produk lengkap.

## Batasan penting / next tasks

1. **F03/F04 + BE-02 belum lengkap:** form pengajuan pengelola, dokumen, status/revisi, queue reviewer dan approval grants belum ada. UI common account menjelaskan hal ini, bukan mengaku sudah dapat self-upgrade.
2. Multi-role/org context switching belum didesain; demo switch tetap env-gated dan bukan mekanisme grant role user.
3. Tree create untuk owner existing mensyaratkan user/org/legalitas `verified`. Seed kawasan lama memakai legalStatus nonkanonik dan geometri lama mungkin kosong; jangan auto-verify untuk membuat form berhasil. Periksa lewat admin kawasan.
4. Evidence client sudah mengikuti field backend baru, tetapi upload-before-first-submission belum tersedia. Timeline measurements, offline domain sync dan real storage acceptance menunggu BE-04/05.
5. Corporate journey, beneficiary names, payment VA/instructions/expiry dan certificate file menunggu BE-06. User baru belum memiliki checkout grants otomatis.
6. Pagination wrapper tersedia, tetapi seluruh tabel belum dimigrasikan ke server paging/meta. Beberapa halaman di luar lingkup inti masih memiliki fallback/data contoh; lanjut audit sebelum klaim seluruh UI bebas data rekaan.
7. Semua route/menu belum sepenuhnya capability-driven; perbaikan utama pada effective role dan tree actions. Luaskan regression tests untuk setiap halaman sebelum gate F02 penuh.

Kontrak pasangan: `../../../web-backend/docs/contracts/2026-11-27-core-api.md`. Handoff backend menjelaskan migration `20261127000000_scoped_tree_registration`, yang sudah diterapkan ke DB **lokal** port 5434. Tidak seed ulang, tidak reset, tidak deploy production, tidak commit/push.

### Melanjutkan

Prioritas berikut: finalisasi data/dokumen/reviewer pengelola dan multi-role policy → implement BE-02/F03/F04 → browser UAT create/review/publish. Selalu catat task IDs, changed files, migration/backfill dan test evidence aktual di `docs/handoffs/`.
