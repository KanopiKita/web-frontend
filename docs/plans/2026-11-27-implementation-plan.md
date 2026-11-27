# Rencana implementasi web — rapat dan gap PRD

Tanggal: 27 November 2026. Status: **implementasi bertahap; sebagian fondasi F01/F02/F03/F05 selesai, roadmap belum selesai**.
Progres aktual dan batasan: [handoff fondasi](../handoffs/2026-11-27-core-foundation-handoff.md).
Audit: [gap frontend](2026-11-27-prd-gap-analysis.md).
Pasangan: `../../../web-backend/docs/plans/2026-11-27-implementation-plan.md` (BE-00..07, keputusan D01..08).

## Prinsip delivery

- Pertahankan Next.js/MUI dan fitur existing; refactor incremental, bukan rewrite.
- Hak akses dari server (`/me`, grants/capabilities, resource scope); menu/route guard hanya lapisan UX.
- Jenis adopter individu/corporate tidak otomatis role administratif.
- User baru atau pengajuan pending mendapat onboarding/status, bukan fallback menjadi adopter terverifikasi atau pengelola.
- Tidak ada data koordinat, pengukuran, paid, carbon atau sync success rekaan.
- Belum ada izin implementasi mobile di repo web; mobile-only Surveyor tetap membutuhkan API backend.

## F00 — Sign-off dan kontrak (P0)
- [ ] Finalisasi D01..04 backend: ADMIN vs SUPERADMIN, multi-role/org, common registration, field/dokumen pengelola, reviewer, create vs publish, transisi surveyor web → mobile.
- [ ] Inventaris halaman: admin / pengelola / adopter individu / adopter corporate / neutral onboarding; buat route-to-capability matrix.
- [ ] Sepakati payload tree/evidence/membership/user verify/password dan enum/status; request/response fixtures dari BE-00.
**Acceptance:** kontrak disepakati sebelum form baru diaktifkan. Jangan menganggap endpoint pengajuan yang diusulkan sudah tersedia.

## F01 — API client dan state/error contracts (P0; audit F06/F07)
Dependensi: BE-00, hardening BE-01 berjalan seiring.
- [x] Perbaiki verifyUser → verification_status, membership → role_id, tree payload kanonik, evidence init/complete integrity fields (+ explicit submission_id).
- [x] Hapus fallback assignment salah; sediakan getAssignedAssignments(`/assignments`), jangan fallback admin→public pada client setiap error. Pemilihan endpoint area kini eksplisit sesuai role.
- [x] API error typed mempertahankan HTTP status, domain code, details dan request_id untuk field error/403/conflict/retry UX.
- [ ] Pertahankan meta list pagination, filter/search/sort server; jangan membuang halaman selain default first page.
- [ ] Stable idempotency key per aksi yang dipakai ulang pada retry, termasuk refresh-token retry; reset setelah aksi benar-benar selesai/dibatalkan.
- [x] Password change tidak dikirim ke PATCH user yang tak mendukungnya; UI dinonaktifkan. Profil sendiri kini memakai PATCH /me.
**Acceptance:** contract tests terhadap app HTTP backend; 400/403/409/5xx tidak menjadi sukses kosong. Mutasi retry tidak menghasilkan duplikasi.

## F02 — Role, capabilities dan pemisahan kanal (P0; audit F03/F05/F13)
Dependensi: D01/D02/D04, BE-01.
- [x] Kenali ADMIN eksplisit dengan scope berbeda dari SUPERADMIN; unknown role menjadi akun umum tanpa akses operasional.
- [ ] Bootstrap sesi dari `/me`; localStorage user bukan sumber grant. Dukung neutral account/onboarding dan approved owner refresh.
- [ ] Route guard + menu + CTA menggunakan capability dan konteks sah. Pisahkan tree.create/review/publish/availability dan admin user management.
- [ ] Surveyor-only user sudah diarahkan ke profil/mobile dan API mobile tetap ada; multi-role/context user belum tersedia dan perlu pengujian saat model dipilih.
- [ ] Demo account switch tetap disabled untuk produksi; true context switching harus melalui backend grants, bukan login password seed.
**Acceptance:** direct URL role tidak sah ditolak; ADMIN tidak berubah menjadi SUPERADMIN; pending user bisa melihat status tetapi tidak mengakses operasional.

## F03 — Registrasi common data dan onboarding pengelola (P0; audit F01/F02)
Dependensi: BE-02 dan kontrak F00/F01.
- [x] Refactor `src/views/Register.tsx`: common name/email/phone/password/consent; hilangkan pemilihan role yang tidak diproses dan gabungan nama-organisasi. Endpoint /auth/register tidak memberi grant operasional.
- [ ] Setelah login, tampilkan opsi pengajuan pengelola; jenis adopter/corporate menjadi profil/alur tersendiri sesuai BE-06, bukan grant bebas.
- [ ] Form pengajuan bertahap: profil tambahan, penanggung jawab, dokumen privat, review dan submit. Field wajib ditentukan D03; jangan mengarang KYC wajib.
- [ ] Draft/retry/error tanpa kehilangan input, validasi field server/client, signed upload progress dan explicit successful receipt.
- [ ] Halaman status DRAFT/SUBMITTED/UNDER_REVIEW/REVISION_REQUIRED/APPROVED/REJECTED: alasan, history, edit/resubmit sesuai policy.
- [ ] Approved → refresh `/me`/server context → menu pengelola aktif. Pending/rejected tidak membuka dashboard pengelola.
**Acceptance:** pengguna baru mencapai pengajuan tanpa akses operasional; revision loop dan persetujuan mengubah akses hanya sesudah server menyetujui.

## F04 — Pemeriksaan admin atas pengajuan (P0; audit F02)
Dependensi: BE-02, F02/F03.
- [ ] Antrean pengajuan dengan search/filter/status/paging dan detail applicant + dokumen signed/private.
- [ ] Keputusan approve/revision/reject dengan alasan/section notes, confirmation, disabled duplicate submit dan concurrency conflict reload.
- [ ] Tampilkan reviewer/waktu/history; verifikasi user/organisasi/legalitas lahan tetap dibedakan dari role approval.
**Acceptance:** admin berwenang saja; dua reviewer tidak menghasilkan dua role grants; applicant tidak dapat mengubah keputusan melalui client.

## F05 — Tambah pohon pengelola dan admin di web (P0; audit F04/F05)
Dependensi: BE-03, F01/F02, keputusan publish D04.
- [x] Perbaiki register modal `src/app/(dashboard)/trees/page.tsx` dan `KanopiApi.registerTree` berdasarkan kontrak kanonik/client UUID; payload identik retry tetap key sama, edit input menjadi aksi baru.
- [ ] Pilihan lahan dari scoped operational endpoint, bukan seluruh publik; owner hanya lahan kelola terverifikasi; ADMIN sesuai org, SUPERADMIN platform.
- [x] Validasi lat/lon dan akurasi eksplisit; hapus default contoh dan fallback koordinat. Field DBH/height yang tidak disimpan endpoint dihapus dari form create.
- [ ] Tampilkan kandidat/menunggu review setelah create; tangani duplicate suspected, out-of-bound, permission denied dan version conflict.
- [ ] Pisahkan tombol create/review/publish berdasarkan capability dan policy; adopter tidak memiliki tambah pohon. Surveyor create berada pada mobile + BE-03 assigned API.
**Acceptance:** owner/admin create valid berhasil; cross-area/pending/adopter denied. Input kosong tidak pernah menjadi koordinat contoh. Retry satu kandidat.

## F06 — Review survei, evidence dan approved timeline (P1; audit F11)
Dependensi: BE-04/05.
- [ ] Review menampilkan template/version, konteks tugas/pohon, GPS flags, foto integrity dan signed URL, reviewer notes, revision history.
- [ ] Gunakan submission-based workflow, bukan hanya perubahan status pohon; publikasi mengikuti server state machine.
- [ ] Timeline/logbook hanya approved-published; unit/metode/tanggal dan missing data jelas; tidak menampilkan draft sebagai hasil final.
- [ ] Status offline/queued di admin hanya jika benar-benar dari server; web tidak mengklaim membangun local offline surveyor.
**Acceptance:** satu approved monitoring muncul sekali di timeline adopter; pending tidak muncul. Error foto memberi retry, tidak thumbnail sukses palsu.

## F07 — Pengalaman adopter web individu/corporate (P1; audit F08/F09)
Dependensi: BE-06, F01/F02, D05/D06.
- [ ] Dedicated adopter journey: explorer map/list, area/tree detail, portfolio Pohon Saya, transaksi dan profil; tidak reuse dashboard operasional sebagai statistik pribadi.
- [ ] Account type/profile corporate, organization context switch, scope summary dan menu/actions berdasarkan purchase/member permissions.
- [ ] Checkout: eligible tree → paket backend → nama penerima min/max → review/consent → order idempotent → VA/payment instructions → status otoritatif/result/recovery.
- [ ] Tampilkan expiry server, stale/unavailable tree, delayed callback dan refresh status; UI tidak memanggil webhook untuk mengubah paid.
- [ ] Harga/nama paket mengikuti D05; jangan hardcode Rp500k maupun seed lama tanpa keputusan.
- [ ] Portfolio dan order korporasi milik organization, bukan sekadar filter payer; membership revoked membersihkan data/context dan menolak akses.
**Acceptance:** individu dan corporate sandbox checkout sampai portfolio; pengguna lain dan member revoked tidak dapat membuka order/certificate privat.

## F08 — Sertifikat, dampak, laporan dan notifikasi (P1/P2; audit F10/F12)
Dependensi: BE-04/06 untuk sertifikat/logbook; BE-05/07 dan D07 untuk analytics/delivery.
- [ ] Download/pratinjau sertifikat resmi per transaksi, exact beneficiary names, pending/issued/revoked/version dan QR verification URL dari backend.
- [ ] Bedakan certificate adopsi dari carbon credit; semua metrik mencantumkan scope/unit/date/method/verified atau unavailable.
- [ ] Impact, conservation distribution, leaderboard individu/corporate max 100 dan export report hanya setelah ranking/privacy/formula disetujui.
- [ ] Inbox unread/mark read/deep links memakai data nyata; hapus badge angka hardcoded.
**Acceptance:** sertifikat benar-benar terbit dan authorized; tidak ada angka ekologis atau notifikasi yang dipalsukan untuk memenuhi layout.

## F09 — QA, keamanan dan dokumentasi release (P1 berkelanjutan)
- [ ] Browser E2E: registrasi → pengajuan/revisi → approval → create pohon → review/publish; adopter checkout/logbook setelah backend siap.
- [ ] Role/permission negative tests pada UI dan direct API; 401 refresh, expired session, 403, empty, network failure, duplicate click dan concurrency.
- [ ] Accessibility keyboard/focus/label/contrast, responsive form/table/map dan loading/error/empty handling. Brand boleh shared; aturan 5 bottom tabs mobile tidak diwajibkan untuk dashboard web.
- [ ] Threat-model token localStorage/JS cookie; rencanakan session/BFF HttpOnly bila dipilih, lengkap CSRF/XSS dan deployment implications, bukan mengganti auth sepihak.
- [ ] Jalankan tests/typecheck/lint/build sesuai repo, simpan hasil nyata dan perbaiki warning/config tooling terpisah dari fitur.
- [ ] Perbarui PRD web setelah UAT: hilangkan klaim 100%/production final yang tidak terverifikasi. Handoff setiap delivery di `docs/handoffs/`.
**Acceptance:** smoke/E2E gate lulus pada staging, test evidence dan known limitations tersimpan, tidak ada perubahan besar tanpa regression check.

## Milestone dan dependency gate

1. **Delivery 1:** F00..05 + BE-00..03 — selaras rapat: common registration, approval pengelola, tambah pohon tiga role dan akses scoped.
2. **Delivery 2:** F06 + BE-04/05 — survey/evidence/logbook dan server sync nyata; integrasi perangkat menunggu repo mobile.
3. **Delivery 3:** F07/sertifikat F08 + BE-06 — adopter web individu/corporate dan pembayaran sandbox lengkap.
4. **Delivery 4:** analytics/notifikasi F08 + BE-07, hardening F09 — menunggu keputusan domain.

F09 berjalan pada setiap delivery. UI skeleton dapat paralel; jangan enable mutasi yang belum melewati gate backend. Waktu kalender dan pemilik personal belum ditetapkan karena kapasitas tim/keputusan produk belum tersedia.
