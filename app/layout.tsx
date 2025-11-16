import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '游戏工坊AI - 免费游戏素材生成器',
  description: '使用AI技术生成高质量的游戏素材，包括角色、场景、道具和UI元素。免费使用，支持多种风格和自定义参数。',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-foreground min-h-screen`}>
        <Providers>
          <div className="fixed inset-0 grid-pattern opacity-30 z-0" aria-hidden="true"></div>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}