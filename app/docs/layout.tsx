import { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

export const metadata: Metadata = {
  title: '文档 - 游戏工坊AI',
  description: '游戏工坊AI文档，了解如何使用AI生成高质量游戏素材',
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <Header />
      
      <main className="container mx-auto px-4 py-6 relative z-10 flex-1">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
      
      <Footer />
    </div>
  )
}