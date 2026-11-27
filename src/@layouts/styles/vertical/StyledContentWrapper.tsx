'use client'

// Third-party Imports
import styled from '@emotion/styled'

// Util Imports
import { commonLayoutClasses, verticalLayoutClasses } from '@layouts/utils/layoutClasses'

const StyledContentWrapper = styled.div`
  block-size: 100dvh;
  max-block-size: 100dvh;
  flex: 1 1 0%;
  min-inline-size: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &:has(.${verticalLayoutClasses.content}>.${commonLayoutClasses.contentHeightFixed}) {
    max-block-size: 100dvh;
    overflow: hidden;
  }
`

export default StyledContentWrapper
