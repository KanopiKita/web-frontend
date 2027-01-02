import SurveyDetailPage from '@/features/surveys/views/SurveyDetailPage'

type PageProps = {
  params: Promise<{ id: string }>
}

const Page = async ({ params }: PageProps) => {
  const { id } = await params

  return <SurveyDetailPage submissionId={id} />
}

export default Page
