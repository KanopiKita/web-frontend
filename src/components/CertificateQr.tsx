import { toQR } from '@/libs/vendor/toqr'

// toqr 0.1.1 (MIT) is vendored with its license for reproducible offline builds.
export default function CertificateQr({ value }: { value: string }) {
  const matrix = toQR(value)
  const size = Math.sqrt(matrix.length)
  const path = Array.from(matrix, (dark, index) => dark ? `M${index % size + 4} ${Math.floor(index / size) + 4}h1v1h-1z` : '').join('')
  return <svg role='img' aria-label='QR nomor sertifikat untuk verifikasi' width='120' height='120' viewBox={`0 0 ${size + 8} ${size + 8}`} shapeRendering='crispEdges'>
    <rect width='100%' height='100%' fill='white' /><path d={path} fill='black' />
  </svg>
}
