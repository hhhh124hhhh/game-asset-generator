'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Download, Heart, Trash2, Eye, Calendar, Filter } from 'lucide-react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'

interface GenerationHistory {
  id: string
  prompt: string
  optimizedPrompt: string
  imageUrl: string
  timestamp: string
  assetType: string
  model: string
  width: number
  height: number
  isFavorite: boolean
}

export default function HistoryPage() {
  const [history, setHistory] = useState<GenerationHistory[]>([])
  const [filteredHistory, setFilteredHistory] = useState<GenerationHistory[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('date')

  useEffect(() => {
    // 从localStorage加载历史记录
    const savedHistory = localStorage.getItem('generationHistory')
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory)
      setHistory(parsedHistory)
      setFilteredHistory(parsedHistory)
    } else {
      // 如果没有历史记录，创建一些示例数据
      const sampleHistory: GenerationHistory[] = [
        {
          id: '1',
          prompt: '魔法剑',
          optimizedPrompt: 'epic magical sword with glowing runes, fantasy weapon, enchanted blade, mystical energy, detailed, 4k game asset',
          imageUrl: 'https://fastly.picsum.photos/id/622/512/512.jpg?hmac=W7KWZIogvQ_2UZ6PyenuPf82wSUXB4i8j_Dp0_NOP1k',
          timestamp: '2024-01-15T10:30:00Z',
          assetType: '武器',
          model: 'flux',
          width: 512,
          height: 512,
          isFavorite: false
        },
        {
          id: '2',
          prompt: '森林精灵',
          optimizedPrompt: 'beautiful forest elf with pointed ears, long green hair, mystical nature spirit, fantasy character, detailed illustration, game character design',
          imageUrl: 'https://fastly.picsum.photos/id/851/512/512.jpg?hmac=pxw0masK968LPumB1iReOJiGCvYpvrjctuxwRzcThkg',
          timestamp: '2024-01-15T09:45:00Z',
          assetType: '角色',
          model: 'flux',
          width: 512,
          height: 512,
          isFavorite: true
        },
        {
          id: '3',
          prompt: '龙鳞护甲',
          optimizedPrompt: 'dragon scale armor, protective gear, fantasy armor, metallic scales, detailed texture, game equipment, high quality',
          imageUrl: 'https://fastly.picsum.photos/id/497/512/512.jpg?hmac=kJsOD1uzFXQpkbtm1IJQgHHBiJ4RjNLAcTgyCaolgHU',
          timestamp: '2024-01-15T08:20:00Z',
          assetType: '护甲',
          model: 'flux',
          width: 512,
          height: 512,
          isFavorite: false
        }
      ]
      setHistory(sampleHistory)
      setFilteredHistory(sampleHistory)
    }
  }, [])

  useEffect(() => {
    let filtered = history

    // 搜索过滤
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.optimizedPrompt.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // 类型过滤
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.assetType === filterType)
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        case 'prompt':
          return a.prompt.localeCompare(b.prompt)
        case 'type':
          return a.assetType.localeCompare(b.assetType)
        default:
          return 0
      }
    })

    setFilteredHistory(filtered)
  }, [history, searchTerm, filterType, sortBy])

  const toggleFavorite = (id: string) => {
    const updatedHistory = history.map(item => 
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    )
    setHistory(updatedHistory)
    localStorage.setItem('generationHistory', JSON.stringify(updatedHistory))
  }

  const deleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id)
    setHistory(updatedHistory)
    localStorage.setItem('generationHistory', JSON.stringify(updatedHistory))
  }

  const clearAllHistory = () => {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      setHistory([])
      setFilteredHistory([])
      localStorage.removeItem('generationHistory')
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('zh-CN')
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-dark text-white p-6">
        <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">生成历史</h1>
          <p className="text-gray-400">查看您的所有AI生成历史记录</p>
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-dark-lighter border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">总生成数</p>
                  <p className="text-2xl font-bold">{history.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-lighter border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">收藏数</p>
                  <p className="text-2xl font-bold">{history.filter(item => item.isFavorite).length}</p>
                </div>
                <Heart className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-lighter border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">角色</p>
                  <p className="text-2xl font-bold">{history.filter(item => item.assetType === '角色').length}</p>
                </div>
                <Badge variant="secondary">角色</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-lighter border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">武器</p>
                  <p className="text-2xl font-bold">{history.filter(item => item.assetType === '武器').length}</p>
                </div>
                <Badge variant="secondary">武器</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 搜索和过滤 */}
        <Card className="bg-dark-lighter border-gray-700 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="搜索提示词..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-dark border-gray-600 text-white"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-40 bg-dark border-gray-600 text-white">
                  <SelectValue placeholder="类型过滤" />
                </SelectTrigger>
                <SelectContent className="bg-dark border-gray-600">
                  <SelectItem value="all">全部类型</SelectItem>
                  <SelectItem value="角色">角色</SelectItem>
                  <SelectItem value="武器">武器</SelectItem>
                  <SelectItem value="护甲">护甲</SelectItem>
                  <SelectItem value="道具">道具</SelectItem>
                  <SelectItem value="场景">场景</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-40 bg-dark border-gray-600 text-white">
                  <SelectValue placeholder="排序方式" />
                </SelectTrigger>
                <SelectContent className="bg-dark border-gray-600">
                  <SelectItem value="date">按日期</SelectItem>
                  <SelectItem value="prompt">按提示词</SelectItem>
                  <SelectItem value="type">按类型</SelectItem>
                </SelectContent>
              </Select>
              {history.length > 0 && (
                <Button 
                  variant="destructive" 
                  onClick={clearAllHistory}
                  className="flex items-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>清空历史</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 历史记录列表 */}
        {filteredHistory.length === 0 ? (
          <Card className="bg-dark-lighter border-gray-700">
            <CardContent className="p-8 text-center">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">暂无历史记录</h3>
              <p className="text-gray-400">开始生成您的第一个游戏素材吧！</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHistory.map((item) => (
              <Card key={item.id} className="bg-dark-lighter border-gray-700 overflow-hidden hover:border-primary transition-colors">
                <CardHeader className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {item.assetType}
                    </Badge>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleFavorite(item.id)}
                        className={`h-8 w-8 ${item.isFavorite ? 'text-red-500' : 'text-gray-400'} hover:text-red-500`}
                      >
                        <Heart className={`h-4 w-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteHistoryItem(item.id)}
                        className="h-8 w-8 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className="text-sm text-white line-clamp-2">
                    {item.prompt}
                  </CardTitle>
                  <p className="text-xs text-gray-400">
                    {formatDate(item.timestamp)}
                  </p>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="space-y-3">
                    <div className="relative group">
                      <img
                        src={item.imageUrl}
                        alt={item.prompt}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex items-center space-x-2"
                        >
                          <Eye className="h-4 w-4" />
                          <span>查看</span>
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">原始提示词:</p>
                        <p className="text-xs text-white line-clamp-2">{item.prompt}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">优化提示词:</p>
                        <p className="text-xs text-primary line-clamp-2">{item.optimizedPrompt}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-600">
                      <div className="text-xs text-gray-400">
                        {item.width}×{item.height}
                      </div>
                      <div className="text-xs text-gray-400">
                        {item.model}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-primary hover:text-primary/80"
                      >
                        <Download className="h-3 w-3 mr-1" />
                        下载
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        </div>
      </div>
    </>
  )
}