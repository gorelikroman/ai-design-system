import React from 'react'
import figma from '@figma/code-connect'
import { MainButton } from '../src/app/components/design-kit/MainButton'

figma.connect(MainButton, 'https://www.figma.com/design/IhA4sJGAztWKehQ9hFqRfK?node-id=9999-2343', {
  example: () => (
    <MainButton
      text="All Treatments"
      color="primary"
      style="solid"
      onClick={() => undefined}
    />
  ),
  links: [
    {
      name: 'GitHub: MainButton',
      url: 'https://github.com/gorelikroman/Figma-make/blob/main/src/app/components/design-kit/MainButton.tsx',
    },
  ],
})
