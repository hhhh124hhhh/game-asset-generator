'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Gamepad2, 
  Search, 
  History, 
  Bookmark, 
  User, 
  Menu, 
  X,
  Book,
  Code,
  Settings,
  Home,
  Heart,
  Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiSettingsPanel } from '@/components/settings/api-settings-panel'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const pathname = usePathname()

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <header className="bg-glass border-b border-dark-lighter sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Gamepad2 className="text-white text-xl" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white">
              <span className="text-primary text-shadow">游戏</span>工坊<span className="text-primary text-shadow">AI</span>
            </h1>
          </Link>
          
          <div className="hidden md:flex items-center space-x-6 flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-dark h-4 w-4" />
              <Input 
                type="text" 
                placeholder="搜索素材、风格、主题..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-dark-lighter text-light-dark rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-dark-light transition-all"
              />
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            {/* 页面切换按钮 */}
            <div className="flex items-center bg-dark-lighter rounded-lg p-1">
              <Link href="/">
                <Button 
                  variant={pathname === "/" ? "default" : "ghost"} 
                  size="sm" 
                  className={`flex items-center space-x-1 ${pathname === "/" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                >
                  <Home className="h-4 w-4" />
                  <span>生成器</span>
                </Button>
              </Link>
              <Link href="/collections">
                <Button 
                  variant={pathname === "/collections" ? "default" : "ghost"} 
                  size="sm" 
                  className={`flex items-center space-x-1 ${pathname === "/collections" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                >
                  <Heart className="h-4 w-4" />
                  <span>收藏</span>
                </Button>
              </Link>
              <Link href="/history">
                <Button 
                  variant={pathname === "/history" ? "default" : "ghost"} 
                  size="sm" 
                  className={`flex items-center space-x-1 ${pathname === "/history" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                >
                  <History className="h-4 w-4" />
                  <span>历史</span>
                </Button>
              </Link>
            </div>
            
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="tooltip">
                  <Settings className="h-5 w-5 text-light-dark hover:text-primary transition-colors" />
                  <span className="tooltip-text">API设置</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-dark-lighter border-dark-lighter">
                <DialogHeader>
                  <DialogTitle className="text-white">API服务设置</DialogTitle>
                </DialogHeader>
                <ApiSettingsPanel onClose={() => setIsSettingsOpen(false)} />
              </DialogContent>
            </Dialog>
            
            <Button variant="ghost" size="icon" className="tooltip">
              <Bookmark className="h-5 w-5 text-light-dark hover:text-primary transition-colors" />
              <span className="tooltip-text">已保存素材</span>
            </Button>
            
            <Button variant="ghost" size="icon" className="tooltip">
              <User className="h-5 w-5 text-light-dark hover:text-primary transition-colors" />
              <span className="tooltip-text">个人资料</span>
            </Button>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            className="md:hidden" 
            onClick={toggleMobileMenu}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div 
            className="md:hidden mt-4 pt-4 border-t border-dark-lighter"
          >
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-dark h-4 w-4" />
                <Input 
                  type="text" 
                  placeholder="搜索素材、风格、主题..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-dark-lighter text-light-dark rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-dark-light transition-all w-full"
                />
              </div>
            </div>
            
            {/* Mobile page switcher */}
            <div className="mb-4">
              <div className="flex items-center bg-dark-lighter rounded-lg p-1">
                <Link href="/" className="flex-1">
                  <Button 
                    variant={pathname === "/" ? "default" : "ghost"} 
                    size="sm" 
                    className={`w-full flex items-center justify-center space-x-1 ${pathname === "/" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                  >
                    <Home className="h-4 w-4" />
                    <span>生成器</span>
                  </Button>
                </Link>
                <Link href="/collections" className="flex-1">
                  <Button 
                    variant={pathname === "/collections" ? "default" : "ghost"} 
                    size="sm" 
                    className={`w-full flex items-center justify-center space-x-1 ${pathname === "/collections" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                  >
                    <Heart className="h-4 w-4" />
                    <span>收藏</span>
                  </Button>
                </Link>
                <Link href="/history" className="flex-1">
                  <Button 
                    variant={pathname === "/history" ? "default" : "ghost"} 
                    size="sm" 
                    className={`w-full flex items-center justify-center space-x-1 ${pathname === "/history" ? "bg-primary text-white" : "text-light-dark hover:text-primary"}`}
                  >
                    <History className="h-4 w-4" />
                    <span>历史</span>
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="flex flex-col space-y-2">
              <Link href="/docs" className="flex items-center space-x-2 py-2 px-3 rounded-md hover:bg-dark-lighter">
                <Book className="h-4 w-4" />
                <span>使用文档</span>
              </Link>
              <Link href="/api-guide" className="flex items-center space-x-2 py-2 px-3 rounded-md hover:bg-dark-lighter">
                <Code className="h-4 w-4" />
                <span>API指南</span>
              </Link>
            </div>
            <Link href="/saved-assets" className="flex items-center space-x-2 text-light-dark hover:text-primary">
              <Save className="h-4 w-4" />
              <span>已保存素材</span>
            </Link>
            <Link href="/profile" className="flex items-center space-x-2 text-light-dark hover:text-primary">
              <User className="h-4 w-4" />
              <span>个人资料</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}