import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'
import styles from './Textarea.module.css'

export type TextareaSize = 'sm' | 'md' | 'lg'

export interface TextareaProps
  extends Omit<ComponentPropsWithRef<'textarea'>, 'size'> {
  size?: TextareaSize
  invalid?: boolean
}

export function Textarea({
  size = 'md',
  invalid = false,
  className,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'

  return (
    <textarea
      {...props}
      className={cx(styles.textarea, styles[size], className)}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      data-invalid={isInvalid ? '' : undefined}
    />
  )
}
