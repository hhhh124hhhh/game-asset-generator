'use client'

import Link from 'next/link'
import { Gamepad2, Twitter, Github, MessageCircle, Instagram } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-glass border-t border-dark-lighter py-6 mt-8 relative z-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Gamepad2 className="text-white text-sm" />
            </div>
            <h2 className="text-xl font-display font-bold text-white">
              <span className="text-primary text-shadow">游戏</span>工坊<span className="text-primary text-shadow">AI</span>
            </h2>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 mb-4 md:mb-0">
            <Link href="/docs" className="text-light-dark hover:text-primary transition-colors">
              文档
            </Link>
            <Link href="/api-guide" className="text-light-dark hover:text-primary transition-colors">
              API指南
            </Link>
            <Link href="/history" className="text-light-dark hover:text-primary transition-colors">
              历史记录
            </Link>
            <Link href="/collections" className="text-light-dark hover:text-primary transition-colors">
              收藏
            </Link>
            <Link href="/about" className="text-light-dark hover:text-primary transition-colors">
              关于我们
            </Link>
          </div>
          
          <div className="flex space-x-4">
            <Link href="#" className="text-light-dark hover:text-primary transition-colors">
              <Twitter className="h-4 w-4" />
            </Link>
            <Link href="#" className="text-light-dark hover:text-primary transition-colors">
              <MessageCircle className="h-4 w-4" />
            </Link>
            <Link href="#" className="text-light-dark hover:text-primary transition-colors">
              <Instagram className="h-4 w-4" />
            </Link>
            <Link href="#" className="text-light-dark hover:text-primary transition-colors">
              <Github className="h-4 w-4" />
            </Link>
          </div>
        </div>
        
        <div className="border-t border-dark-lighter mt-6 pt-6 text-center text-sm text-light-dark">
          <p>© 2025 GameCraft AI. 保留所有权利。生成的素材可用于个人和商业用途。</p>
        </div>
      </div>
    </footer>
  )
}