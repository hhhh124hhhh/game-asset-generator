'use client'

import { useState, useMemo } from 'react'
import { useCollections } from '@/hooks/use-collections'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/use-toast'
import { 
  Search, 
  Grid, 
  List, 
  Download, 
  Trash2, 
  Star, 
  Heart,
  Copy,
  ExternalLink,
  Filter
} from 'lucide-react'
import Link from 'next/link'

export default function CollectionsPage() {
  const { collections, isLoading, getCollectionAssets, removeFromCollection } = useCollections()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [selectedCollection, setSelectedCollection] = useState<string>('all')

  // 获取所有收藏的素材
  const allAssets = useMemo(() => {
    const assets: any[] = []
    collections.forEach(collection => {
      collection.assets.forEach(asset => {
        assets.push({
          ...asset,
          collectionId: collection.id,
          collectionName: collection.name
        })
      })
    })
    return assets
  }, [collections])

  // 过滤收藏项
  const filteredAssets = allAssets.filter(item => {
    const matchesSearch = (item.prompt?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                         (item.tags?.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase())) || false)
    const matchesCategory = selectedCategory === 'all' || item.assetType === selectedCategory
    const matchesCollection = selectedCollection === 'all' || item.collectionId === selectedCollection
    return matchesSearch && matchesCategory && matchesCollection
  })

  // 统计各类别数量
  const categoryStats = allAssets.reduce((acc, item) => {
    acc[item.assetType] = (acc[item.assetType] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // 统计各收藏夹数量
  const collectionStats = collections.reduce((acc, collection) => {
    acc[collection.id] = collection.assets.length
    return acc
  }, {} as Record<string, number>)

  const handleDownload = async (item: any) => {
    try {
      const response = await fetch(item.imageUrl)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `game-asset-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast({
        title: "下载成功",
        description: "素材已下载到本地"
      })
    } catch (error) {
      toast({
        title: "下载失败",
        description: "请稍后重试",
        variant: "destructive"
      })
    }
  }

  const handleRemoveFromCollection = (assetId: string, collectionId: string) => {
    removeFromCollection(collectionId, assetId)
    setSelectedItems(prev => prev.filter(item => item !== assetId))
    
    toast({
      title: "已移除",
      description: "素材已从收藏中移除"
    })
  }

  const handleSelectItem = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedItems.length === filteredAssets.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(filteredAssets.map(item => item.id))
    }
  }

  const handleBatchDelete = () => {
    selectedItems.forEach(id => {
      const item = filteredAssets.find(asset => asset.id === id)
      if (item) {
        handleRemoveFromCollection(id, item.collectionId)
      }
    })
    setSelectedItems([])
    
    toast({
      title: "批量删除成功",
      description: `已删除 ${selectedItems.length} 个收藏项`
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "已复制",
      description: "提示词已复制到剪贴板"
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">加载收藏中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和统计 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">我的收藏</h1>
          <p className="text-muted-foreground">
            共收藏 {allAssets.length} 个素材，分布在 {collections.length} 个收藏夹中
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
          </Button>
          
          {selectedItems.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBatchDelete}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              删除选中 ({selectedItems.length})
            </Button>
          )}
        </div>
      </div>

      {/* 搜索和筛选 */}
      <Card className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="搜索素材、提示词、标签..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-col lg:flex-row gap-4">
            <Tabs value={selectedCollection} onValueChange={setSelectedCollection} className="flex-1">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">全部收藏夹 ({allAssets.length})</TabsTrigger>
                {collections.slice(0, 2).map(collection => (
                  <TabsTrigger key={collection.id} value={collection.id}>
                    {collection.name} ({collectionStats[collection.id] || 0})
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="flex-1">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all">全部 ({allAssets.length})</TabsTrigger>
                <TabsTrigger value="character">角色 ({categoryStats.character || 0})</TabsTrigger>
                <TabsTrigger value="scene">场景 ({categoryStats.scene || 0})</TabsTrigger>
                <TabsTrigger value="item">道具 ({categoryStats.item || 0})</TabsTrigger>
                <TabsTrigger value="ui">UI ({categoryStats.ui || 0})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </Card>

      {/* 收藏列表 */}
      {filteredAssets.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">
              {searchQuery || selectedCategory !== 'all' || selectedCollection !== 'all' ? '没有找到匹配的收藏' : '还没有收藏任何素材'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || selectedCategory !== 'all' || selectedCollection !== 'all'
                ? '尝试调整搜索条件或筛选器' 
                : '开始生成并收藏您喜欢的游戏素材吧！'
              }
            </p>
            {allAssets.length === 0 && (
              <Button asChild>
                <Link href="/">开始生成</Link>
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className={viewMode === 'grid' 
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
          : "space-y-4"
        }>
          {filteredAssets.map((item) => (
            <Card key={item.id} className={`overflow-hidden hover:shadow-lg transition-shadow ${
              selectedItems.includes(item.id) ? 'ring-2 ring-primary' : ''
            }`}>
              <div className={viewMode === 'list' ? 'flex' : ''}>
                {/* 选择框 */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.id)}
                    onChange={() => handleSelectItem(item.id)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                </div>
                
                {/* 图片预览 */}
                <div className={viewMode === 'list' ? 'w-24 h-24 flex-shrink-0' : 'relative h-48'}>
                  <img 
                    src={item.imageUrl} 
                    alt={item.prompt || '收藏的素材'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <span className="bg-black/50 text-white text-xs px-2 py-1 rounded">
                      {item.assetType}
                    </span>
                  </div>
                </div>
                
                {/* 内容信息 */}
                <div className="p-4 flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-sm truncate mb-1">
                        {item.prompt || '未命名素材'}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        来自: {item.collectionName}
                      </p>
                    </div>
                  </div>
                  
                  {/* 标签 */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.tags.slice(0, 3).map((tag: string, index: number) => (
                        <span key={index} className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded">
                          {tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{item.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  
                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(item)}
                      className="flex-1"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      下载
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(item.prompt || '')}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveFromCollection(item.id, item.collectionId)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}