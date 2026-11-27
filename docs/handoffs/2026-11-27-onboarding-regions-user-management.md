# Handoff — onboarding global, wilayah, dan hapus user

Tanggal: 27 November 2026
Status: frontend web selaras dengan backend onboarding/wilayah/soft delete; review admin onboarding belum dibuat.

## Yang sudah diimplementasikan

### Onboarding global

- Halaman `/onboarding` dihapus.
- `OnboardingProvider` dipasang di dashboard layout.
- Dialog multi-step muncul otomatis untuk status `NOT_STARTED`, `DRAFT`, `NEEDS_REVISION`, atau `REJECTED`.
- Dialog dapat ditutup; banner dashboard tetap muncul.
- Step: peran → informasi dasar → dokumen (jika perlu) → status → welcome.
- Adopter individu tidak melewati dokumen; dialog tidak lagi auto-close saat status menjadi `APPROVED`.
- Draft disimpan ke backend.
- Dokumen berupa tautan URL; upload biner belum ada.

File utama:

```text
src/features/onboarding/
  api.ts
  types/index.ts
  schemas.ts
  errors.ts
  queryKeys.ts
  lib.ts
  hooks/useOnboarding.ts
  hooks/useOnboardingDialog.ts
  components/OnboardingProvider.tsx
  components/OnboardingDialog.tsx
  components/RoleStep.tsx
  components/BasicInfoStep.tsx
  components/DocumentsStep.tsx
  components/StatusStep.tsx
  components/WelcomeStep.tsx
  components/OnboardingBanner.tsx
```

### Wilayah combo box

- `src/features/regions/`
- MUI Autocomplete bertingkat: provinsi → kabupaten/kota → kecamatan.
- TanStack Query `staleTime: Infinity`.
- Reset child saat parent berubah.
- Backend memvalidasi hierarki saat submit.
- Data saat ini sampai kecamatan; desa/kelurahan belum.

### Hapus user admin

- Tombol Hapus di tabel user.
- Dialog konfirmasi.
- Optimistic removal dari cache.
- Backend soft delete: user hilang dari daftar, sesi dicabut, email dibebaskan.

### Lain-lain

- Dashboard banner onboarding dengan kontras lebih tinggi.
- Badge “Portal Aktif” di top bar dihapus.
- Menu USER: Dashboard/Profil aktif, fitur operasional terkunci.
- Proxy mengarahkan `/onboarding` lama dan route terbatas USER ke `/dashboard`.
- Notifikasi onboarding membuka dialog lewat event `kanopi:open-onboarding`.

## Verifikasi

```text
npm run typecheck             lulus
npm run test:dashboard        22 lulus
npm run test:auth             6 lulus
npm run test:features         2 lulus
npm run test:onboarding       5 lulus
npm run build                 lulus
```

Uji UI produksi:

- `/users` 200 dengan sesi admin
- `/incidents` 200 dengan sesi admin
- dialog onboarding ter-render
- route terkunci USER → `/dashboard`

## Kontrak backend yang dipakai

```text
GET    /onboarding
PATCH  /onboarding/draft
POST   /onboarding/submit
GET    /regions/provinces
GET    /regions/regencies?province_code=
GET    /regions/districts?regency_code=
DELETE /users/:id
GET    /notifications
```

## Yang belum selesai

1. Halaman admin review onboarding.
2. Upload dokumen onboarding (presigned S3), bukan URL.
3. Village/kelurahan combo.
4. Halaman status onboarding terpisah bila dialog ditutup (saat ini banner + dialog).
5. Multi-role dan perpindahan organisasi.
6. Migrasi halaman besar lain ke pola feature module.

## Risiko

- Soft delete tidak menghapus baris DB; ini keputusan audit.
- Jika user menutup dialog, pengingat bergantung pada banner/notifikasi.
- Status `PENDING` tetap dapat memakai dashboard dasar, tetapi fitur operasional dikunci.
- Dokumen berupa tautan eksternal belum tentu privat.

## Langkah berikutnya

1. Admin onboarding review UI.
2. Upload dokumen privat.
3. Desa/kelurahan.
4. Selaraskan mobile dengan kontrak baru.
