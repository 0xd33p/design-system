import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import styles from './Checkbox.module.css'

export interface CheckboxProps
  extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> {
  id: string
  label: ReactNode
  description?: ReactNode
  className?: string
}

export function Checkbox({
  id,
  label,
  description,
  className,
  disabled,
  ...props
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cx(styles.option, className)}
      data-disabled={disabled ? '' : undefined}
    >
      <span className={styles.control}>
        <input
          {...props}
          id={id}
          type="checkbox"
          disabled={disabled}
          className={styles.input}
        />
        <span className={styles.box} aria-hidden="true" />
      </span>
      <span className={styles.content}>
        <span className={styles.label}>{label}</span>
        {description ? (
          <span className={styles.description}>{description}</span>
        ) : null}
      </span>
    </label>
  )
}
