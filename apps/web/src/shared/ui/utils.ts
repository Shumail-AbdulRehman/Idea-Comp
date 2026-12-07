import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function nameInitials(name: string) {
  const words = name.trim().split(/\s+/)
  const parts = words.length > 1 ? [words[0], words.at(-1)] : words
  return parts.map(word => Array.from(word ?? '')[0] ?? '').join('').toLocaleUpperCase()
}
