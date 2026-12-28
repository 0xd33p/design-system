import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox, type CheckboxProps } from '@0xd33p/ui'
import { expect, userEvent, within } from 'storybook/test'

function ControlledCheckboxDemo({
  defaultChecked,
  ...props
}: CheckboxProps) {
  const [checked, setChecked] = useState(Boolean(defaultChecked))

  return (
    <div className="docs-stack">
      <Checkbox
        {...props}
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
      />
      <p role="status">{checked ? 'Enabled' : 'Disabled'}</p>
    </div>
  )
}

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: {
    id: 'notifications',
    label: 'Email notifications',
    description: 'Send a summary each morning.',
    disabled: false,
  },
  argTypes: {
    disabled: { control: 'boolean' },
  },
  render: (args) => (
    <div className="docs-stack">
      <Checkbox {...args} />
    </div>
  ),
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: /Email notifications/,
    })
    await expect(checkbox).not.toBeChecked()
    await expect(checkbox).toHaveAccessibleName(/Email notifications/)
    await expect(checkbox).toHaveAccessibleName(/Send a summary each morning\./)
    await userEvent.click(checkbox)
    await expect(checkbox).toBeChecked()
  },
}

export const Checked: Story = {
  args: {
    id: 'two-factor',
    label: 'Require two-factor authentication',
    description: 'Applied to every workspace member.',
    defaultChecked: true,
  },
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: /Require two-factor authentication/,
    })
    await expect(checkbox).toBeChecked()
  },
}

export const Controlled: Story = {
  render: (args) => <ControlledCheckboxDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole('checkbox', {
      name: /Email notifications/,
    })
    await expect(checkbox).not.toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent('Disabled')
    await userEvent.click(checkbox)
    await expect(checkbox).toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent('Enabled')
  },
}

export const Disabled: Story = {
  args: {
    id: 'locked-option',
    label: 'Export workspace data',
    description: 'export:read',
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: /Export workspace data/,
    })
    await expect(checkbox).toBeDisabled()
  },
}

export const PermissionOptions: Story = {
  name: 'Permission options',
  render: () => (
    <div className="docs-stack">
      <Checkbox
        id="permission-monitoring"
        name="permissions"
        value="monitoring:read"
        label="Theo dõi sự kiện"
        description="monitoring:read"
      />
      <Checkbox
        id="permission-admin"
        name="permissions"
        value="admin"
        label="Quản trị viên"
        description="Admin"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const monitoring = canvas.getByRole('checkbox', {
      name: /monitoring:read/,
    })
    const admin = canvas.getByRole('checkbox', { name: /Admin/ })

    await expect(monitoring).toBeEnabled()
    await expect(monitoring).toHaveAccessibleName(/Theo dõi sự kiện/)
    await expect(canvas.getByText('Theo dõi sự kiện')).toBeVisible()
    await expect(admin).toBeEnabled()
    await expect(admin).toHaveAccessibleName(/Quản trị viên/)
    await expect(canvas.getByText('Quản trị viên')).toBeVisible()
    await userEvent.click(monitoring)
    await expect(monitoring).toBeChecked()
    await userEvent.click(admin)
    await expect(admin).toBeChecked()
  },
}
