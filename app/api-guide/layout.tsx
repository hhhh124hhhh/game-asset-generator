import { Metadata } from 'next'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

export const metadata: Metadata = {
  title: 'API指南 - 游戏工坊AI',
  description: 'Pollinations.ai API使用指南，学习如何集成AI图像生成到你的应用中',
}

export default function ApiGuideLayout({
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