import type { Metadata } from 'next'
import SessionUnavailablePage from '@/features/auth/views/SessionUnavailablePage'

export const metadata: Metadata = { title: 'Koneksi Terganggu — Kanopi Kita', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ redirect?: string | string[] }> }) {
  const { redirect } = await searchParams

  return <SessionUnavailablePage redirect={typeof redirect === 'string' ? redirect : undefined} />
}
