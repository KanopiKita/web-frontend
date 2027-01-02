import type { CsvColumn } from '@/utils/csv'

import type { AdoptionOrderDto, AdoptionOrderRow, AdoptionTreeDto } from './types'

export const ADOPTION_FINANCE_CSV_FILENAME = 'rekapitulasi-keuangan-adopsi-kanopi.csv'

export const ADOPTION_FINANCE_CSV_COLUMNS: CsvColumn<AdoptionOrderRow>[] = [
  { header: 'Order ID', value: row => row.orderId },
  { header: 'Nama Adopter', value: row => row.adopterName },
  { header: 'Tipe', value: row => row.adopterType },
  { header: 'Jenis', value: row => row.package },
  { header: 'Pohon', value: row => row.treeCode },
  { header: 'Kawasan', value: row => row.area },
  { header: 'Nominal', value: row => row.amount },
  { header: 'Gateway', value: row => row.gateway },
  { header: 'Status', value: row => row.status },
  { header: 'Sertifikat', value: row => row.certId }
]

/** Keep only trees the adoption API reports as eligible for reservation. */
export function filterEligibleTrees(trees: AdoptionTreeDto[]): AdoptionTreeDto[] {
  return trees.filter(tree => tree.adoptionStatus === 'ELIGIBLE')
}

export function toAdoptionOrderRow(order: AdoptionOrderDto): AdoptionOrderRow {
  const issuedCertificate = order.adoption?.certificates?.find(
    certificate => certificate.status === 'issued'
  )
  const isArea = order.orderType === 'AREA'
  const areaName =
    order.area?.name ||
    order.zone?.name ||
    order.tree?.area?.name ||
    '—'

  return {
    orderId: order.orderNo,
    adopterName: order.payer?.name || '—',
    adopterType: order.orgId ? 'ORGANIZATION' : 'INDIVIDUAL',
    package: isArea ? 'Adopsi Area' : 'Adopsi Pohon',
    treeCode: isArea
      ? `${order.items?.length ?? 0} pohon`
      : order.tree?.treeCode || '—',
    area: areaName,
    amount: `${order.currency} ${Number(order.amount).toLocaleString('id-ID')}`,
    gateway: '—',
    date: new Date(order.createdAt).toLocaleString('id-ID'),
    status: order.status,
    certId: issuedCertificate?.certificateNo || '-'
  }
}
