import React from 'react'
import figma from '@figma/code-connect'
import { MainInput } from '../src/app/components/design-kit/MainInput'

figma.connect(MainInput, 'https://www.figma.com/design/IhA4sJGAztWKehQ9hFqRfK?node-id=12131-37843', {
  props: {
    label: figma.string('label'),
    placeholder: figma.string('content'),
    obligatory: figma.boolean('obligatory'),
  },
  example: (props) => (
    <MainInput
      label={props.label || 'E-mail'}
      placeholder={props.placeholder || 'Placeholder'}
      obligatory={props.obligatory}
      type="text"
      value=""
      onChange={() => undefined}
    />
  ),
  links: [
    {
      name: 'GitHub: MainInput',
      url: 'https://github.com/gorelikroman/Figma-make/blob/main/src/app/components/design-kit/MainInput.tsx',
    },
  ],
})
