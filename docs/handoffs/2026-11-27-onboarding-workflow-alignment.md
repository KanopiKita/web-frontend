# Handoff — Penyelarasan Form Onboarding dengan Workflow

Tanggal: 27 November 2026
Status: form web selesai; halaman review admin dan filter katalog belum.

## Perubahan UI

### Adopter

Pilihan `Jenis Adopter` sekarang:

- Individu
- Corporate / Perusahaan
- Sponsor

`Sponsor` adalah sub-tipe corporate. Field corporate/sponsor:

- Nama Perusahaan/Lembaga
- Alasan Ketertarikan
- Skema Kerja Sama yang Diharapkan

Adopter individu tetap otomatis aktif tanpa step verifikasi.

### Pengelola Area

Field baru berupa combo bertingkat:

1. Kategori Area: Kawasan Hutan / Non Kawasan Hutan
2. Sub-kategori Area
3. Jenis Area

Contoh:

```text
Kawasan Hutan -> Kawasan Konservasi -> Taman Nasional
Kawasan Hutan -> Perhutanan Sosial -> Hutan Desa
Non Kawasan Hutan -> Hak Guna Usaha
```

Sub-kategori yang hanya punya satu jenis otomatis memilih jenis tersebut.

### Surveyor

Field baru `Jenis Aktivitas`:

- Surveyor Aksi Mitigasi
- Surveyor Monitoring Pohon

## File utama

```text
src/features/onboarding/types/index.ts
src/features/onboarding/lib.ts
src/features/onboarding/schemas.ts
src/features/onboarding/components/BasicInfoStep.tsx
src/features/onboarding/hooks/useOnboardingDialog.ts
src/features/onboarding/components/OnboardingDialog.tsx
tests/onboarding.test.ts
```

## State form

- `accountType` tidak lagi disimpan sebagai field form.
- Sumber kebenaran: `adopterKind`.
- `accountType` diturunkan lewat `getAccountType()`:
  - INDIVIDUAL -> INDIVIDUAL
  - CORPORATE/SPONSOR -> CORPORATE
- Payload tetap mengirim `account_type: CORPORATE` untuk sponsor.

## Validasi

- Corporate/sponsor wajib mengisi perusahaan, alasan ketertarikan, dan skema kerja sama.
- Pengelola wajib memilih kategori, sub-kategori, dan jenis area yang valid.
- Surveyor wajib memilih jenis aktivitas.
- Validasi area memakai `isValidAreaTypePath()`.

## Verifikasi

```text
npm run verify   lulus
  typecheck
  test:dashboard 22
  test:auth 6
  test:features 2
  test:onboarding 12
  build
npx eslint src/features/onboarding tests/onboarding.test.ts   lulus
```

## Halaman admin

Menu sidebar di section **Operasional & Tim**:

```text
Verifikasi          <- label group, bukan link
  Pengelola Lahan   -> /admin/onboarding/pengelola-lahan
  Adopter           -> /admin/onboarding/adopter
  Surveyor          -> /admin/onboarding/surveyor
```

"Verifikasi" hanya label group menu. Tidak ada tab filter peran di dalam halaman; filter peran dilakukan lewat menu per role.

Halaman berjudul "Verifikasi".

Fitur:

- Tab filter: Menunggu Review, Perlu Revisi, Disetujui, Ditolak, Semua.
- Tabel pemohon: nama, email, peran, jenis, progres dokumen, tanggal, status.
- Dialog review:
  - ringkasan data pengajuan;
  - daftar dokumen dengan status per dokumen;
  - tombol Verifikasi / Tolak per dokumen;
  - catatan penolakan per dokumen;
  - catatan keseluruhan;
  - aksi Setujui, Minta Revisi, Tolak.
- Setujui diblokir jika masih ada dokumen ditolak.
- Minta Revisi/Tolak wajib catatan.

File utama:

```text
src/app/(dashboard)/admin/onboarding/page.tsx
src/features/onboarding/views/AdminOnboardingPage.tsx
src/features/onboarding/components/AdminOnboardingTable.tsx
src/features/onboarding/components/AdminOnboardingReviewDialog.tsx
src/features/onboarding/hooks/useAdminOnboarding.ts
src/features/onboarding/hooks/useAdminOnboardingPage.ts
```

Hak akses:

- `src/libs/rbacConfig.ts` menambahkan `/admin/onboarding`.
- `src/proxy.ts` memasukkan route ke `ADMIN_ONLY`.

## Status dokumen untuk pemohon

Step Verifikasi sekarang menampilkan:

- ringkasan data yang diajukan;
- daftar dokumen;
- status `Menunggu review`, `Terverifikasi`, atau `Ditolak`;
- catatan penolakan per dokumen;
- tanggal review dokumen.

## Catatan

- Taksonomi frontend ada di `features/onboarding/lib.ts` dan harus disinkronkan dengan `web-backend/src/modules/onboarding/area-taxonomy.ts`.
- Draft lama tanpa field baru akan meminta pengguna melengkapi saat revisi.
- Filter katalog dan laporan sponsor belum memakai data baru.
