# Audit PRD dan progres web KanopiKita

Tanggal: 27 November 2026. Snapshot frontend `7f057b1`, backend `91afc6c` + working tree.
Status: inspeksi kode + tes lokal, bukan penilaian deployment live.

## 1. Sumber dan perubahan baseline

- `../../../docs/KANOPI_KITA_PRD_Mobile_Adopter_v1.0.md`: auth individu/corporate, discovery, checkout, portfolio, monitoring, certificate, impact dan cross-role DIFF.
- `../../../docs/PRD_KanopiKita_Mobile_Surveyor_v2.0.md`: assignment-first, review-gated, scope, evidence, offline/sync dan UAT.
- `../../../docs/KANOPI_MOBILE_DESIGN_SYSTEM_PRD_v1.0.md`: desain mobile, bukan perintah memigrasikan MUI/Next web ke React Native.
- `../../PRD_WEB_DASHBOARD.md`: baseline web historis yang menyebut 100% implemented; klaim ini tidak dipakai sebagai evidence completion.
- Notulen terbaru: Pengelola Lahan dan Admin di web; Surveyor di mobile; Adopter Individu/Corporate di web + mobile; common registration lalu pengajuan/verifikasi khusus pengelola; tambah pohon oleh pengelola/surveyor/admin.

PRD lama membatasi adopter terutama mobile; rapat memperluas adopter ke web. Web lama menyediakan workspace surveyor; rapat mengarahkan surveyor mobile. Perlu transisi akses, bukan menghapus API mobile atau menganggap menu tersembunyi cukup aman.

Konflik internal PRD mobile: KDS §5.3/AC-003 memakai Beranda/Pohon/Peta/Adopsi/Profil sedangkan functional Adopter §3 memakai Beranda/Jelajah/Pohon Saya/Dampak/Profil dengan shortcut 2×3. Usulkan functional PRD mengendalikan navigasi; catat sign-off sebelum mobile. Tidak ada repo mobile di workspace; implementasi Android/iOS tidak dinilai selesai/belum secara remote.

## 2. Yang sudah ada

Next.js 16 + React 19 + MUI 7/Materialize, app shell, theme, login/register, middleware yang memverifikasi `/me` ke backend, client route guard, role menus, Mapbox/MapLibre map component, halaman dashboard/kawasan/pohon/surveys/adoptions/certificates/incidents/calendar/users/master/settings. API client memiliki token refresh, GET dedup/cache dan mutasi idempotency header.

Ini fondasi operasional yang bisa dipertahankan. Jumlah halaman dan build/typecheck bukan bukti seluruh alur produk selesai.

## 3. Matriks gap

| ID | Requirement / perubahan rapat | Bukti saat ini | Kekurangan dan prioritas |
|---|---|---|---|
| F01 | Registrasi akun umum, role pengelola sesudah verifikasi | `src/views/Register.tsx` menawarkan ADOPTER/AREA_OWNER/SURVEYOR | `accountType` tidak dikirim; semuanya memanggil registerAdopter. Organisasi hanya disatukan dalam string nama. UI berjanji peran yang tidak diaktifkan; backend membuat user tanpa membership. **P0** |
| F02 | Profil/pengajuan/verifikasi pengelola | `/users` dan organisasi memiliki verifikasi umum | Tidak ada form pengajuan pengelola, dokumen privat, status/revisi/history dan review khusus. Verifikasi user/org bukan approval role pengelola. **P0** |
| F03 | ADMIN dan kanal sesuai rapat | `rbacConfig.ts` dan middleware mengenal 4 role tanpa ADMIN | Backend punya ADMIN; frontend normalize role unknown menjadi ADOPTER, middleware menolak ADMIN/user baru tanpa role. SURVEYOR masih punya workspace web. Butuh neutral onboarding dan explicit deny unknown. **P0** |
| F04 | Create pohon pengelola/admin | `trees/page.tsx` mempunyai register modal | Request latitude/longitude/health_status berbeda dari lat/lon/initial_health backend, client_uuid absen; backend capability create hanya surveyor. Form default koordinat/DBH/height dan fallback `parseFloat(...) || contoh` berisiko memasukkan data rekaan. **P0** |
| F05 | Capability dan scope, bukan role label saja | `canReview` disamakan untuk SUPERADMIN/AREA_OWNER; banyak halaman role-based | Owner seed tidak punya tree.publish; list `/admin/trees` memerlukan capability itu. Tombol dapat muncul tetapi API 403. Pisahkan create/review/publish dan resource scope dari identitas role. **P0** |
| F06 | Integrasi kontrak typed | API client dan tipe domain tersedia | verifyUser `{status}` vs strict verification_status; membership role_code vs role_id; evidence init/complete field mismatch; PATCH password tak diterima backend. TypeScript kedua repo tetap lulus karena tipe lokal tidak memvalidasi kontrak runtime. **P0** |
| F07 | Error/loading/empty jujur dan pagination | Client unwrap `json.data`; halaman menerima array | Backend envelope list sudah kompatibel dengan array; masalahnya meta paging dibuang. Beberapa fallback `.catch(() => [])`/admin→public menutupi 403/network sebagai dataset kosong/berbeda. Assignment fallback `/surveyor/assignments` tidak ada; backend `/assignments`. **P0/P1** |
| F08 | Adopter Individu/Corporate web | Role ADOPTER, order page, `/me/adoptions` client tersedia | Belum ada distinct onboarding/profil corporate dan active organization portfolio/purchase authority, dedicated portfolio/logbook/transaction journey yang memenuhi PRD. Dashboard backend untuk adopter masih agregasi published global, bukan kontribusi dirinya. **P1** |
| F09 | Checkout package/nama/VA/status | Order modal menggunakan tree/package; reconcile admin memakai endpoint internal | Belum ada beneficiary inputs min/max, flow payment initiation/VA/instructions/expiry/status/recovery yang lengkap. Jangan memakai webhook dari browser untuk simulasi paid. Harga seed berbeda dari SRC-06 PRD. **P1** |
| F10 | Sertifikat dan metrik ilmiah | Halaman sertifikat/QR/print tersedia; backend certificate metadata dan carbon null | Preview/print browser bukan bukti backend file resmi/versioned. Beneficiary, issuance/revocation/download authorization dan methodology belum lengkap end-to-end. **P1/P2** |
| F11 | Monitoring approved/logbook, review evidence | Surveys/review/evidence pages tersedia | Backend belum menerapkan approved survey menjadi measurement/event history, sehingga belum ada kontrak timeline lengkap. Evidence signing nyata sudah ada tetapi konteks init bergantung submission terakhir; real upload roundtrip belum diuji. **P1** |
| F12 | Notifikasi, impact, leaderboard/report | Ada inbox API dan navbar/menu | Belum ada bukti delivery pipeline domain/push lengkap, leaderboard Top 100 dengan privacy/ranking, impact/report approved-method. Beberapa badge menu hardcoded. **P2** |
| F13 | Production/security claims | Middleware melakukan backend session validation; demo switching dibatasi env | Fondasi auth baik; token masih localStorage/JS cookie sehingga perlu threat-model XSS/session handling. Switch demo login akun seed bukan switch role user sebenarnya. PRD 100% implemented/live tidak dapat ditegaskan dari audit lokal. **P1** |

## 4. Pemetaan backlog PRD lama

| Sumber requirement | Status yang dapat dibuktikan | Rencana |
|---|---|---|
| DIFF-ADMIN ADM-01 / rapat pengelola | Verifikasi umum ada; approval pengelola belum ada | F03/F04 pada implementation plan + BE-02 |
| DIFF-AREA AREA-01..03 | CRUD area, polygon/legal doc fields dan registri ada; izin create/approval belum selaras | F02/F05 + BE-01/03 |
| Adopter AUTH-04..07, WF-ADP-06 | Belum ada onboarding distinct corporate dan verifikasi lengkap | F03/F07 + BE-02/06 |
| EXP-01..09, PAY-001..009 | Peta/list/order foundations ada; staged checkout VA/nama/policy belum lengkap | F07 + BE-06 |
| TREE-01..06, MON-001..003, CERT-001..002 | Basic entity/order/certificate views ada; histori approved/beneficiaries/file resmi parsial/belum | F06/F07/F08 + BE-04/06 |
| IMP-001..004, leaderboard Top 100 | Belum ada pipeline/metode dan UI lengkap yang tervalidasi | F08 + BE-07 |
| Surveyor offline UAT | Web review tersedia; batch backend belum memproses domain | Dependensi BE-04/05 dan repo mobile terpisah, bukan membuat sync field-work di web |
| KDS mobile | Brand bisa disejajarkan, web MUI tetap | F09 accessibility/state checks; jangan menyalin aturan bottom tabs mobile ke dashboard web |

## 5. Hasil validasi

- `npm run test:dashboard`: **7/7 lulus** (session middleware dan beberapa contract assertions).
- `npx tsc --noEmit --incremental false`: **lulus**.
- Backend pembanding: **36/36 unit tests**, 7 suites, typecheck lulus.
- Warning frontend: beberapa konfigurasi `.npmrc` berorientasi pnpm tidak dikenali npm dan ada deprecation Node module.register; bukan kegagalan tes.

Belum diuji: browser E2E, render/accessibility di browser/device, real create/upload/checkout, lint/build produksi, live deployment, performance/load dan mobile. Tidak ada persentase completion yang kredibel tanpa UAT dan denominator requirement.

Lanjut ke [plan frontend](2026-11-27-implementation-plan.md) dan [handoff](../handoffs/2026-11-27-audit-handoff.md). Audit backend rinci: `../../../web-backend/docs/plans/2026-11-27-prd-gap-analysis.md`.
