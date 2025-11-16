import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import CollectionsPage from '@/components/collections/collections-page'
import Link from 'next/link'
import { ArrowLeft, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Collections() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <Header />
      
      {/* 页面导航横幅 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回生成器
              </Button>
            </Link>
            <Bookmark className="w-6 h-6" />
            <span className="font-medium text-lg">我的收藏</span>
          </div>
          <div className="text-sm opacity-90">
            管理您收藏的游戏素材
          </div>
        </div>
      </div>
      
      <main className="container mx-auto px-4 py-6 relative z-10 flex-1">
        <div className="w-full h-full">
          <CollectionsPage />
        </div>
      </main>
      
      <Footer />
    </div>
  )
}