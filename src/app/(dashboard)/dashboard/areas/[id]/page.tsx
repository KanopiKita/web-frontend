import AreaDetailPage from '@/features/areas/views/AreaDetailPage'

type PageProps = {
  params: Promise<{ id: string }>
}

const Page = async ({ params }: PageProps) => {
  const { id } = await params

  return <AreaDetailPage areaId={id} />
}

export default Page
