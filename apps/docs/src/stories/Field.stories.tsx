import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, Input, type FieldProps } from '@0xd33p/ui'
import { expect, within } from 'storybook/test'

type FieldDemoProps = Omit<FieldProps, 'children'> & {
  placeholder?: string
  defaultValue?: string
}

function FieldDemo({ placeholder, defaultValue, ...props }: FieldDemoProps) {
  return (
    <Field {...props} className="docs-stack">
      <Input placeholder={placeholder} defaultValue={defaultValue} />
    </Field>
  )
}

const meta = {
  title: 'Components/Field',
  component: FieldDemo,
  args: {
    id: 'email',
    label: 'Email address',
    description: 'We use this only for account notifications.',
    placeholder: 'you@example.com',
    required: false,
    error: undefined,
  },
  render: (args) => <FieldDemo {...args} />,
} satisfies Meta<typeof FieldDemo>

export default meta
type Story = StoryObj<typeof meta>

export const WithDescription: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText(/Email address/)
    await expect(input).toHaveAttribute(
      'aria-describedby',
      'email-description',
    )
    await expect(input).not.toHaveAttribute('aria-invalid')
    await expect(canvas.getByText('We use this only for account notifications.')).toBeVisible()
  },
}

export const WithError: Story = {
  args: {
    error: 'Enter a valid email address.',
    required: true,
    defaultValue: 'ada@',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText(/Email address/)
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toBeRequired()
    await expect(input).toHaveAttribute(
      'aria-describedby',
      'email-description email-error',
    )
    await expect(canvas.getByText('Enter a valid email address.')).toBeVisible()
  },
}

export const Required: Story = {
  args: {
    required: true,
    description: undefined,
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText(/Email address/)
    await expect(input).toBeRequired()
    await expect(input).not.toHaveAttribute('aria-invalid')
  },
}
