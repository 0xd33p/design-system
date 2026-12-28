import type { ComponentPropsWithRef } from 'react'
import { cx } from '../../lib/cx'
import styles from './Input.module.css'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps
  extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  size?: InputSize
  invalid?: boolean
}

export function Input({
  size = 'md',
  invalid = false,
  className,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'

  return (
    <input
      {...props}
      className={cx(styles.input, styles[size], className)}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      data-invalid={isInvalid ? '' : undefined}
    />
  )
}
