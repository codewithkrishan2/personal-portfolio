'use client'

import { ThemeProvider as NextThemeProvider } from 'next-themes'
import MotionProvider from './motion/MotionProvider'

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      {/* Global reduced-motion handling for every motion component below. */}
      <MotionProvider>{children}</MotionProvider>
    </NextThemeProvider>
  )
}
