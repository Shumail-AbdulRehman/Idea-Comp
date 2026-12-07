import type { ComponentProps } from 'react'
import { Overlay } from './dialog'

type DrawerProps = Omit<ComponentProps<typeof Overlay>, 'drawer'>

export function Drawer(props: DrawerProps) {
  return <Overlay {...props} drawer />
}
