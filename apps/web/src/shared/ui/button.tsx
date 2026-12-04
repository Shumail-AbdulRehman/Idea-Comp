import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from './utils'
import './ui.css'

const buttonVariants = cva('pr-button', {
  variants: {
    variant: {
      primary: 'pr-button-primary',
      live: 'pr-button-live',
      danger: 'pr-button-danger',
      secondary: 'pr-button-secondary',
      quiet: 'pr-button-quiet',
      'ghost-on-dark': 'pr-button-ghost-on-dark',
      stage: 'pr-button-live',
    },
    size: { default: 'pr-button-default', large: 'pr-button-large' },
  },
  defaultVariants: { variant: 'primary', size: 'default' },
})

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ asChild, variant, size, className, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
