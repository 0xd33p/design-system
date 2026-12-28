import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field, Textarea } from '@0xd33p/ui'
import { expect, userEvent, within } from 'storybook/test'

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  args: {
    placeholder: 'Write a note...',
    rows: 4,
    size: 'md',
    invalid: false,
    disabled: false,
    'aria-label': 'Note body',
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
      <Textarea {...args} />
    </div>
  ),
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', {
      name: 'Note body',
    })
    await expect(textarea).toBeVisible()
    await expect(textarea).toHaveAttribute('rows', '4')
    await userEvent.type(textarea, 'Draft note')
    await expect(textarea).toHaveValue('Draft note')
  },
}

export const Invalid: Story = {
  args: {
    invalid: true,
    defaultValue: 'A note that needs attention',
  },
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', {
      name: 'Note body',
    })
    await expect(textarea).toHaveAttribute('aria-invalid', 'true')
    await expect(textarea).toHaveAttribute('data-invalid')
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Read-only note content',
  },
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', {
      name: 'Note body',
    })
    await expect(textarea).toBeDisabled()
  },
}

export const Sizes: Story = {
  render: (args) => (
    <div className="docs-stack">
      <Textarea {...args} size="sm" aria-label="Small textarea" />
      <Textarea {...args} size="md" aria-label="Medium textarea" />
      <Textarea {...args} size="lg" aria-label="Large textarea" />
    </div>
  ),
}

export const WithField: Story = {
  name: 'With Field',
  render: () => (
    <Field
      id="note-body"
      label="Note body"
      description="Use at least 20 characters."
      error="Note is too long."
      required
      className="docs-stack"
    >
      <Textarea rows={4} placeholder="Write a note..." />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByLabelText(/Note body/)
    await expect(textarea).toHaveAttribute('id', 'note-body')
    await expect(textarea).toHaveAttribute(
      'aria-describedby',
      'note-body-description note-body-error',
    )
    await expect(textarea).toHaveAttribute('aria-invalid', 'true')
    await expect(textarea).toBeRequired()
  },
}
