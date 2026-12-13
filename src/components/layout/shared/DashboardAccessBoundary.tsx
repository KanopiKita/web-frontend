import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import Button from '@mui/material/Button'

import { dehydrate } from '@tanstack/react-query'

import type { ChildrenType } from '@core/types'
import { getMode, getSystemMode } from '@core/utils/serverHelpers'

import LayoutWrapper from '@layouts/LayoutWrapper'
import VerticalLayout from '@layouts/VerticalLayout'
import HorizontalLayout from '@layouts/HorizontalLayout'

import Providers from '@components/Providers'
import Navigation from '@components/layout/vertical/Navigation'
import Navbar from '@components/layout/vertical/Navbar'
import VerticalFooter from '@components/layout/vertical/Footer'
import Header from '@components/layout/horizontal/Header'
import HorizontalFooter from '@components/layout/horizontal/Footer'
import ScrollToTop from '@core/components/scroll-to-top'
import { OnboardingProvider } from '@/features/onboarding/components/OnboardingProvider'
import { fetchServerAccess } from '@/features/access/server'
import { accessQueryKeys } from '@/features/access/queryKeys'
import { ApiError } from '@/libs/api/errors'
import { getQueryClient } from '@/libs/query/getQueryClient'

type Props = ChildrenType & {
  fallbackRedirect?: string
}

export default async function DashboardAccessBoundary({ children, fallbackRedirect }: Props) {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  if (!token) {
    redirect('/login')
  }

  let access

  try {
    access = await fetchServerAccess(token)
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      redirect('/login')
    }

    redirect(fallbackRedirect || '/session-unavailable')
  }

  const queryClient = getQueryClient()
  queryClient.setQueryData(accessQueryKeys.me(), access)

  const direction = 'ltr'
  const mode = await getMode()
  const systemMode = await getSystemMode()

  return (
    <Providers direction={direction} dehydratedState={dehydrate(queryClient)}>
      <OnboardingProvider>
        <LayoutWrapper
          systemMode={systemMode}
          verticalLayout={
            <VerticalLayout navigation={<Navigation mode={mode} />} navbar={<Navbar />} footer={<VerticalFooter />}>
              {children}
            </VerticalLayout>
          }
          horizontalLayout={
            <HorizontalLayout header={<Header />} footer={<HorizontalFooter />}>
              {children}
            </HorizontalLayout>
          }
        />
        <ScrollToTop className='mui-fixed'>
          <Button variant='contained' className='is-10 bs-10 rounded-full p-0 min-is-0 flex items-center justify-center'>
            <i className='ri-arrow-up-line' />
          </Button>
        </ScrollToTop>
      </OnboardingProvider>
    </Providers>
  )
}
