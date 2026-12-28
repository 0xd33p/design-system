'use client'

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { Button, type ButtonProps } from '../Button'
import styles from './Dialog.module.css'

export type DialogSize = 'sm' | 'md' | 'lg'

export interface DialogProps {
  trigger: ReactElement
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: DialogSize
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeLabel?: string
  className?: string
}

export interface DialogCloseProps extends Omit<ButtonProps, 'render'> {
  render?: ReactElement
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function Dialog({
  trigger,
  title,
  description,
  children,
  footer,
  size = 'md',
  open,
  defaultOpen,
  onOpenChange,
  closeLabel = 'Close dialog',
  className,
}: DialogProps) {
  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={
        onOpenChange ? (nextOpen) => onOpenChange(nextOpen) : undefined
      }
    >
      <BaseDialog.Trigger render={trigger} />
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} />
        <BaseDialog.Popup
          className={cx(styles.popup, styles[size], className)}
        >
          <div className={styles.header}>
            <div className={styles.heading}>
              <BaseDialog.Title className={styles.title}>
                {title}
              </BaseDialog.Title>
              {description ? (
                <BaseDialog.Description className={styles.description}>
                  {description}
                </BaseDialog.Description>
              ) : null}
            </div>
            <BaseDialog.Close className={styles.close} aria-label={closeLabel}>
              <CloseIcon />
            </BaseDialog.Close>
          </div>
          {children ? <div className={styles.body}>{children}</div> : null}
          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

export function DialogClose({ render, children, ...props }: DialogCloseProps) {
  if (render) {
    return (
      <BaseDialog.Close render={render}>{children}</BaseDialog.Close>
    )
  }

  return (
    <BaseDialog.Close render={<Button {...props} />}>
      {children}
    </BaseDialog.Close>
  )
}
