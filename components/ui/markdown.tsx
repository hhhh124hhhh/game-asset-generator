'use client'

import React from 'react'

interface MarkdownProps {
  content: string
  className?: string
}

export function Markdown({ content, className = '' }: MarkdownProps) {
  if (!content) return null

  // 简单的Markdown解析器，只支持基本功能
  // 在实际应用中，可以使用更强大的库如react-markdown
  const parseMarkdown = (text: string) => {
    // 处理标题
    text = text.replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4 mt-6">$1</h1>')
    text = text.replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mb-3 mt-5">$1</h2>')
    text = text.replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mb-2 mt-4">$1</h3>')
    
    // 处理粗体和斜体
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    text = text.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
    
    // 处理链接
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>')
    
    // 处理代码块
    text = text.replace(/```(.*?)\n([\s\S]*?)```/gim, '<div class="bg-dark-light rounded-md p-4 mb-4 overflow-x-auto"><pre class="text-sm">$2</pre></div>')
    
    // 处理行内代码
    text = text.replace(/`([^`]+)`/g, '<code class="bg-dark-light px-2 py-1 rounded text-sm">$1</code>')
    
    // 处理列表
    text = text.replace(/^\* (.+)$/gim, '<li class="ml-4 mb-1">• $1</li>')
    
    // 处理引用
    text = text.replace(/^> (.+)$/gim, '<blockquote class="border-l-4 border-primary pl-4 my-2 italic text-light-dark">$1</blockquote>')
    
    // 处理水平线
    text = text.replace(/^---$/gim, '<hr class="my-6 border-dark-lighter" />')
    
    // 处理段落
    text = text.split('\n\n').map(paragraph => {
      // 如果不是已经是HTML标签的行，则包装在段落标签中
      if (!paragraph.trim().match(/^[<]/)) {
        return `<p class="mb-4">${paragraph.replace(/\n/g, '<br />')}</p>`
      }
      return paragraph
    }).join('\n')
    
    return text
  }

  return (
    <div 
      className={`prose prose-invert max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
    />
  )
}