import {
  cloneElement,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cx } from '../../lib/cx'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonRenderProps {
  className?: string
  children?: ReactNode
  'aria-disabled'?: boolean | 'true' | 'false'
  'aria-busy'?: boolean | 'true' | 'false'
  'data-loading'?: string
}

export interface ButtonProps
  extends Omit<ComponentPropsWithRef<'button'>, 'className' | 'children'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  className?: string
  children?: ReactNode
  render?: ReactElement<ButtonRenderProps>
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className,
  children,
  render,
  ...props
}: ButtonProps) {
  const classes = cx(styles.button, styles[variant], styles[size], className)
  const content = (
    <>
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
      {children}
    </>
  )

  if (render) {
    return cloneElement(
      render,
      {
        ...props,
        className: cx(classes, render.props.className),
        'aria-disabled': disabled || loading || undefined,
        'aria-busy': loading || undefined,
        'data-loading': loading ? '' : undefined,
      },
      children === undefined ? render.props.children : content,
    )
  }

  return (
    <button
      {...props}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? '' : undefined}
    >
      {content}
    </button>
  )
}
