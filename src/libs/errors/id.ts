/**
 * Pemetaan pesan error server/klien menjadi Bahasa Indonesia yang ramah pengguna.
 * Semua layar Web wajib memakai helper ini; jangan menampilkan pesan mentah
 * server atau kode error berbahasa Inggris ke pengguna.
 */

export interface ErrorLike {
  code?: unknown
  status?: unknown
  message?: unknown
  details?: unknown
  response?: { status?: unknown }
}

const DEFAULT_FALLBACK = 'Terjadi kesalahan. Silakan coba lagi.'

const CODE_MESSAGES: Record<string, string> = {
  AUTH_INVALID_CREDENTIALS: 'Email atau kata sandi salah.',
  AUTH_RATE_LIMITED: 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat.',
  AUTH_ACCOUNT_INACTIVE: 'Akun Anda tidak aktif. Hubungi administrator.',
  AUTH_EMAIL_NOT_VERIFIED: 'Email belum diverifikasi. Selesaikan verifikasi terlebih dahulu.',
  AUTH_TOKEN_INVALID: 'Sesi Anda sudah berakhir. Silakan masuk kembali.',
  AUTH_TOKEN_EXPIRED: 'Sesi Anda sudah berakhir. Silakan masuk kembali.',
  AUTH_SESSION_REVOKED: 'Sesi Anda telah dicabut. Silakan masuk kembali.',
  EMAIL_VERIFICATION_UNAVAILABLE: 'Verifikasi email sedang tidak tersedia. Coba lagi nanti.',
  RATE_LIMITED: 'Terlalu banyak permintaan. Tunggu beberapa saat lalu coba lagi.',
  FORBIDDEN_CAPABILITY: 'Akun Anda belum memiliki izin untuk melakukan tindakan ini.',
  IDEMPOTENCY_KEY_REUSED: 'Permintaan yang sama sudah pernah diproses. Muat ulang data lalu coba lagi.',
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
  TIMEOUT_ERROR: 'Waktu tunggu koneksi habis. Periksa koneksi internet lalu coba lagi.',
  INTERNAL_ERROR: 'Terjadi kesalahan pada sistem. Silakan coba lagi beberapa saat lagi.',
  HTTP_ERROR: 'Permintaan tidak dapat diproses server. Silakan coba lagi.'
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Data yang dikirim belum lengkap atau tidak valid.',
  401: 'Sesi Anda sudah berakhir. Silakan masuk kembali.',
  403: 'Anda tidak memiliki izin untuk mengakses data ini.',
  404: 'Data yang diminta tidak ditemukan.',
  409: 'Data bertentangan dengan data yang sudah ada.',
  413: 'Ukuran data yang dikirim terlalu besar.',
  422: 'Data yang dikirim tidak dapat diproses.',
  429: 'Terlalu banyak permintaan. Tunggu beberapa saat lalu coba lagi.',
  500: 'Terjadi kesalahan pada sistem. Silakan coba lagi.',
  502: 'Layanan sedang tidak dapat diakses. Silakan coba lagi.',
  503: 'Layanan sedang tidak tersedia. Silakan coba lagi beberapa saat.',
  504: 'Server tidak merespons. Periksa koneksi lalu coba lagi.'
}

const PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bEvidence\b/gi, 'Bukti lapangan'],
  [/\bOnboarding\b/gi, 'Pendaftaran akun'],
  [/\bonboarding\b/gi, 'pendaftaran akun'],
  [/\btautan URL\b/gi, 'tautan'],
  [/\bURL\b/gi, 'tautan'],
  [/\bschema-nya\b/gi, 'susunannya'],
  [/\bschema\b/gi, 'susunan'],
  [/\bDuitku\b/gi, 'layanan pembayaran'],
  [/\bAPI\b/gi, 'layanan'],
  [/\bSuper Admin\b/gi, 'Administrator Utama'],
  [/\bAdmin\b/gi, 'Administrator'],
  [/\bdireview\b/gi, 'ditinjau'],
  [/\breview\b/gi, 'tinjauan'],
  [/\bmonitoring\b/gi, 'pemantauan'],
  [/\bPayload\b/gi, 'Data permintaan'],
  [/\bBody JSON\b/gi, 'Format data permintaan'],
  [/\bJSON\b/gi, 'data permintaan'],
  [/\bGeoJSON\b/gi, 'data peta'],
  [/\bresource\b/gi, 'data terkait'],
  [/\bresources\b/gi, 'data terkait'],
  [/\bdatabase\b/gi, 'data'],
  [/\bclient_uuid\b/gi, 'kode permintaan'],
  [/\bassignment_id\b/gi, 'kode penugasan'],
  [/\btarget_id\b/gi, 'kode sasaran'],
  [/\bsubmission_id\b/gi, 'kode laporan'],
  [/\bidempotency\b/gi, 'permintaan ganda'],
  [/\bTemplate\b/gi, 'Format formulir'],
  [/\bRole\b/gi, 'Peran'],
  [/\bPermission\b/gi, 'Izin akses'],
  [/\bPassword\b/gi, 'Kata sandi'],
  [/\bToken\b/gi, 'Kode sesi'],
  [/\bChecksum\b/gi, 'Keaslian'],
  [/\bStorage\b/gi, 'Penyimpanan'],
  [/\bUpload\b/gi, 'Unggah'],
  [/\bDownload\b/gi, 'Unduh'],
  [/\bFile\b/gi, 'Berkas'],
  [/\bRequest\b/gi, 'Permintaan'],
  [/\bResponse\b/gi, 'Tanggapan'],
  [/\bNetwork\b/gi, 'Jaringan'],
  [/\bTimeout\b/gi, 'Waktu tunggu'],
  [/\bInternal server error\b/gi, 'Terjadi kesalahan pada sistem'],
  [/\bBad Request\b/gi, 'Permintaan tidak valid'],
  [/\bUnauthorized\b/gi, 'Tidak memiliki akses'],
  [/\bForbidden\b/gi, 'Akses ditolak'],
  [/\bNot Found\b/gi, 'Tidak ditemukan'],
  [/\bOrder ID\b/gi, 'Nomor pesanan'],
  [/\bOrder\b/gi, 'Pesanan'],
  [/\bProvider\b/gi, 'Penyedia'],
  [/\bSignature\b/gi, 'Tanda tangan'],
  [/\bCallback\b/gi, 'Pemberitahuan'],
  [/\bSchedule\b/gi, 'Jadwal'],
  [/\bReview\b/gi, 'Tinjauan'],
  [/\bSubmission\b/gi, 'Laporan survei'],
  [/\bAssignment\b/gi, 'Penugasan'],
  [/\bIncident\b/gi, 'Insiden'],
  [/\bPackage\b/gi, 'Paket'],
  [/\bUser\b/gi, 'Pengguna'],
  [/\btemplate\b/gi, 'format formulir'],
  [/\brole\b/gi, 'peran'],
  [/\bpermission\b/gi, 'izin akses'],
  [/\bcallback\b/gi, 'pemberitahuan'],
  [/\bsignature\b/gi, 'tanda tangan'],
  [/\bprovider\b/gi, 'penyedia'],
  [/\border\b/gi, 'pesanan'],
  [/\bupload\b/gi, 'unggah'],
  [/\bfile\b/gi, 'berkas']
]

const EXACT_REPLACEMENTS: Array<[RegExp, string]> = [
  [/Callback Duitku tidak valid\.?/gi, 'Pemberitahuan pembayaran tidak valid.'],
  [/Token callback tidak valid\.?/gi, 'Kode pemberitahuan pembayaran tidak valid.'],
  [/Signature pembayaran tidak valid\.?/gi, 'Tanda tangan pembayaran tidak valid.'],
  [/Provider pembayaran tidak didukung\.?/gi, 'Penyedia pembayaran tidak didukung.'],
  [/Duitku belum tersedia\.?/gi, 'Layanan pembayaran belum tersedia.'],
  [/Payment gateway belum dikonfigurasi\.?/gi, 'Layanan pembayaran belum dikonfigurasi.'],
  [/Evidence tidak ditemukan\.?/gi, 'Bukti lapangan tidak ditemukan.']
]

const ENGLISH_HINT =
  /\b(the|and|is|are|was|were|has|have|been|invalid|failed|failure|error|forbidden|unauthorized|not found|required|must|cannot|unable|already|exists|missing|unsupported|not allowed|too many|internal|server|request|response|bad request|network|timeout|unexpected|unknown|access denied|denied|does not|credentials|expired|revoked|conflict|validation)\b/i

function matchCase(matched: string, replacement: string): string {
  if (/^[a-z]/.test(matched)) {
    return replacement.charAt(0).toLowerCase() + replacement.slice(1)
  }
  return replacement
}

function replaceWithDictionary(input: string): string {
  let output = input
  for (const [pattern, replacement] of EXACT_REPLACEMENTS) {
    output = output.replace(pattern, () => replacement)
  }
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS) {
    output = output.replace(pattern, match => matchCase(match, replacement))
  }
  // Rapikan spasi ganda & kapitalisasi awal kalimat
  output = output.replace(/\s{2,}/g, ' ').trim()
  if (output && /^[a-z]/.test(output)) {
    output = output[0].toUpperCase() + output.slice(1)
  }
  return output
}

function statusFallback(status?: number): string | undefined {
  if (!status) return undefined
  if (status >= 500) return STATUS_MESSAGES[status] || STATUS_MESSAGES[500]
  return STATUS_MESSAGES[status]
}

export function toIndonesianMessage(
  rawMessage: string | null | undefined,
  options: { code?: string; status?: number; fallback?: string } = {}
): string {
  const fallback = options.fallback || DEFAULT_FALLBACK
  const code = options.code?.toUpperCase()
  if (code && CODE_MESSAGES[code]) return CODE_MESSAGES[code]

  const raw = String(rawMessage || '').trim()
  if (!raw) return statusFallback(options.status) || fallback

  // Pesan Axios / fetch mentah berbahasa Inggris tidak boleh lolos
  if (/^(network error|request failed with status code|timeout of \d+ms exceeded|failed to fetch|load failed)/i.test(raw)) {
    if (/timeout/i.test(raw)) return CODE_MESSAGES.TIMEOUT_ERROR
    if (/status code 5\d\d/i.test(raw)) return STATUS_MESSAGES[500]
    if (/network error|failed to fetch|load failed/i.test(raw)) return CODE_MESSAGES.NETWORK_ERROR
    return statusFallback(options.status) || fallback
  }

  const translated = replaceWithDictionary(raw)
  if (ENGLISH_HINT.test(translated)) {
    return statusFallback(options.status) || fallback
  }
  return translated || statusFallback(options.status) || fallback
}

export function getIndonesianErrorMessage(error: unknown, fallback = DEFAULT_FALLBACK): string {
  if (!error) return fallback

  if (typeof error === 'string') {
    return toIndonesianMessage(error, { fallback })
  }

  if (typeof error !== 'object') return fallback

  const candidate = error as ErrorLike
  const code = typeof candidate.code === 'string' ? candidate.code : undefined
  const status =
    typeof candidate.status === 'number'
      ? candidate.status
      : typeof candidate.response?.status === 'number'
        ? candidate.response.status
        : undefined
  const raw = typeof candidate.message === 'string' ? candidate.message : ''

  if (code?.toUpperCase() === 'CLIENT_ERROR' && raw && !ENGLISH_HINT.test(raw)) {
    return replaceWithDictionary(raw) || fallback
  }

  return toIndonesianMessage(raw, { code, status, fallback })
}

export function stripErrorCodes(message: string): string {
  return message.replace(/\s*\(([A-Z][A-Z0-9_]{2,})\)\s*$/g, '').trim()
}
