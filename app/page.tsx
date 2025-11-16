import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { ExternalResourcesNav } from '@/components/layout/external-resources-nav'
import { EnhancedGeneratorLayout } from '@/components/generator/enhanced-generator-layout'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Image, Sparkles } from 'lucide-react'

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <Header />
      
      {/* 功能导航横幅 */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Sparkles className="w-6 h-6" />
            <span className="font-medium">新功能上线：以图生图</span>
            <Badge className="bg-white text-purple-600">Hot</Badge>
          </div>
          <Link href="/img2img-demo">
            <Button variant="secondary" size="sm" className="bg-white text-purple-600 hover:bg-gray-100">
              <Image className="w-4 h-4 mr-2" />
              立即体验
            </Button>
          </Link>
        </div>
      </div>
      
      <main className="container mx-auto px-4 py-6 relative z-10 flex-1">
        <div className="w-full h-full">
          <EnhancedGeneratorLayout />
        </div>
      </main>
      
      <ExternalResourcesNav />
      <Footer />
    </div>
  )
}