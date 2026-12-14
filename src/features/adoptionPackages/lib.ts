export function formatRupiah(value: number) {
  return `Rp ${Number(value).toLocaleString('id-ID')}`
}
