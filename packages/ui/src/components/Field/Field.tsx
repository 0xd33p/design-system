import {
  cloneElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import styles from './Field.module.css'

export interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  required?: boolean
}

export interface FieldProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  id: string
  label: ReactNode
  description?: ReactNode
  error?: ReactNode
  required?: boolean
  children: ReactElement<Partial<FieldControlProps>>
}

export function Field({
  id,
  label,
  description,
  error,
  required = false,
  className,
  children,
  ...props
}: FieldProps) {
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy =
    [children.props['aria-describedby'], descriptionId, errorId]
      .filter(Boolean)
      .join(' ') || undefined

  const control = cloneElement(children, {
    id,
    required: required || undefined,
    'aria-invalid': error ? true : children.props['aria-invalid'],
    'aria-describedby': describedBy,
  })

  return (
    <div
      {...props}
      className={cx(styles.field, className)}
      data-invalid={error ? '' : undefined}
    >
      <label className={styles.label} htmlFor={id}>
        <span>{label}</span>
        {required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {control}
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
