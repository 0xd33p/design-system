import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Dialog, DialogClose } from '@0xd33p/ui'
import {
  expect,
  screen,
  userEvent,
  waitFor,
  within,
} from 'storybook/test'

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: {
    layout: 'centered',
  },
  args: {
    trigger: <Button>Open dialog</Button>,
    title: 'Invite a teammate',
    description:
      'They will receive an email with a link to join this workspace.',
    children: (
      <p>
        Invitations expire after seven days. You can resend an invitation at
        any time from the members page.
      </p>
    ),
    footer: (
      <>
        <DialogClose render={<Button variant="secondary">Cancel</Button>} />
        <Button>Send invite</Button>
      </>
    ),
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole('button', { name: 'Open dialog' }),
    ).toBeVisible()
    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  },
}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}

export const Interactive: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Open dialog',
    })

    await userEvent.click(trigger)

    const dialog = await screen.findByRole('dialog')
    await waitFor(() => expect(dialog).toBeVisible())
    await expect(
      within(dialog).getByRole('heading', { name: 'Invite a teammate' }),
    ).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(
      'They will receive an email with a link to join this workspace.',
    )

    await userEvent.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const FooterClose: Story = {
  name: 'Footer close action',
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', {
      name: 'Open dialog',
    })

    await userEvent.click(trigger)

    const dialog = await screen.findByRole('dialog')
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    )
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const LongContent: Story = {
  name: 'Long content',
  args: {
    defaultOpen: true,
    size: 'lg',
    title: 'Terms of service update',
    children: (
      <div className="docs-prose">
        <p>
          We are updating how workspace data is retained and exported. The
          changes take effect at the start of the next billing cycle.
        </p>
        <p>
          Workspace owners can export notes, roles, and audit history at any
          time from the settings page. Exports are generated in the
          background and remain available for seven days.
        </p>
        <p>
          Members keep access to everything they created. When a member is
          removed, their notes remain in the workspace and ownership transfers
          to the workspace owner.
        </p>
        <p>
          Security reviews happen twice a year. Findings that affect customer
          data are disclosed within seventy-two hours of confirmation.
        </p>
        <p>
          Questions about these terms can be sent to the workspace
          administrator before the effective date.
        </p>
      </div>
    ),
  },
}
