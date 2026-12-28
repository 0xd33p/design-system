import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from '@0xd33p/ui'
import { expect, within } from 'storybook/test'

const meta = {
  title: 'Components/Input',
  component: Input,
  args: {
    placeholder: 'you@example.com',
    size: 'md',
    invalid: false,
    disabled: false,
    'aria-label': 'Email address',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => (
    <div className="docs-stack">
      <Input {...args} />
    </div>
  ),
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Invalid: Story = {
  args: {
    invalid: true,
    defaultValue: 'not-an-email',
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', {
      name: 'Email address',
    })
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAttribute('data-invalid')
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'ada@example.com',
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', {
      name: 'Email address',
    })
    await expect(input).toBeDisabled()
  },
}

export const Sizes: Story = {
  render: (args) => (
    <div className="docs-stack">
      <Input {...args} size="sm" aria-label="Small input" />
      <Input {...args} size="md" aria-label="Medium input" />
      <Input {...args} size="lg" aria-label="Large input" />
    </div>
  ),
}
