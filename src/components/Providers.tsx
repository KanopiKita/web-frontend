// Type Imports
import type { ChildrenType, Direction } from '@core/types'

// Third-party Imports
import type { DehydratedState } from '@tanstack/react-query'

// Context Imports
import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import ThemeProvider from '@components/theme'
import QueryProvider from '@/providers/QueryProvider'

// Util Imports
import { getMode, getSettingsFromCookie, getSystemMode } from '@core/utils/serverHelpers'

type Props = ChildrenType & {
  direction: Direction
  dehydratedState?: DehydratedState
}

const Providers = async (props: Props) => {
  // Props
  const { children, direction, dehydratedState } = props

  // Vars
  const mode = await getMode()
  const settingsCookie = await getSettingsFromCookie()
  const systemMode = await getSystemMode()

  return (
    <QueryProvider dehydratedState={dehydratedState}>
      <VerticalNavProvider>
        <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
          <ThemeProvider direction={direction} systemMode={systemMode}>
            {children}
          </ThemeProvider>
        </SettingsProvider>
      </VerticalNavProvider>
    </QueryProvider>
  )
}

export default Providers
