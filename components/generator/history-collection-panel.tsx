'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SearchFilter, SearchFilters } from '@/components/ui/search-filter'
import { CollectionDialog } from '@/components/ui/collection-dialog'
import { DownloadDialog } from './download-dialog'
import { useGenerationHistory } from '@/hooks/use-generation-history'
import { useCollections } from '@/hooks/use-collections'
import { useToast } from '@/components/ui/use-toast'
import { History, Bookmark, Star, Folder, Plus, X, Search, Filter, Trash2, Edit3, Download } from 'lucide-react'
import { GenerationHistoryItem } from '@/types'

interface HistoryCollectionPanelProps {
  onHistoryItemClick?: (item: GenerationHistoryItem) => void
}

export function HistoryCollectionPanel({ onHistoryItemClick }: HistoryCollectionPanelProps) {
  const [activeTab, setActiveTab] = useState('history')
  const [activeHistoryItem, setActiveHistoryItem] = useState<string | null>(null)
  const [activeCollection, setActiveCollection] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({
    assetType: '',
    style: '',
    dateRange: '',
    sortBy: 'newest'
  })
  const [showDownloadDialog, setShowDownloadDialog] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<GenerationHistoryItem | null>(null)
  
  const { history, isLoading, clearHistory } = useGenerationHistory()
  const { collections, isLoading: collectionsLoading, createCollection, addToCollection, removeFromCollection, isAssetInCollection } = useCollections()
  const { toast } = useToast()

  // 过滤和搜索历史记录
  const filteredHistory = useMemo(() => {
    let filtered = history

    // 搜索过滤
    if (searchQuery.trim()) {
      filtered = filtered.filter(item => 
        item.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.params.assetType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.params.style.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // 素材类型过滤
    if (filters.assetType) {
      filtered = filtered.filter(item => item.params.assetType === filters.assetType)
    }

    // 风格过滤
    if (filters.style) {
      filtered = filtered.filter(item => item.params.style === filters.style)
    }

    // 时间范围过滤
    if (filters.dateRange) {
      const now = Date.now()
      const timeRanges = {
        today: 24 * 60 * 60 * 1000,
        week: 7 * 24 * 60 * 60 * 1000,
        month: 30 * 24 * 60 * 60 * 1000,
        year: 365 * 24 * 60 * 60 * 1000
      }
      
      const range = timeRanges[filters.dateRange as keyof typeof timeRanges]
      if (range) {
        filtered = filtered.filter(item => now - item.timestamp <= range)
      }
    }

    // 排序
    filtered = [...filtered].sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return a.timestamp - b.timestamp
        case 'most-viewed':
          // 暂时使用时间戳作为查看次数代理
          return b.timestamp - a.timestamp
        case 'most-liked':
          // 暂时使用收藏状态作为喜欢次数代理
          return (b.bookmarked ? 1 : 0) - (a.bookmarked ? 1 : 0)
        default: // newest
          return b.timestamp - a.timestamp
      }
    })

    return filtered
  }, [history, searchQuery, filters])

  const formatTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${Math.floor(diff / 86400000)}天前`
  }

  const handleClearHistory = () => {
    if (window.confirm('确定要清除所有历史记录吗？')) {
      clearHistory()
      toast({
        title: "清除成功",
        description: "所有历史记录已清除",
      })
    }
  }

  const handleCreateCollection = () => {
    const name = prompt('请输入收藏夹名称：')
    if (name && name.trim()) {
      createCollection(name.trim())
      toast({
        title: "创建成功",
        description: `收藏夹 "${name}" 已创建`,
      })
    }
  }

  const { updateHistoryItem } = useGenerationHistory()

  // 下载图像功能 - 使用DownloadDialog
  const handleDownload = (item: GenerationHistoryItem) => {
    setSelectedAsset(item)
    setShowDownloadDialog(true)
  }

  const toggleHistoryBookmark = (assetId: string, isBookmarked: boolean, asset: any) => {
    if (isBookmarked) {
      // 从所有收藏夹中移除
      collections.forEach(collection => {
        if (isAssetInCollection(collection.id, assetId)) {
          removeFromCollection(collection.id, assetId)
        }
      })
      
      // 更新历史记录中的收藏状态
      updateHistoryItem(assetId, { bookmarked: false })
      
      toast({
        title: "已取消收藏",
        description: "素材已从所有收藏夹中移除",
      })
    } else {
      // 添加到默认收藏夹
      const defaultCollection = collections.find(c => c.name === '默认收藏') || collections[0]
      if (defaultCollection) {
        addToCollection(defaultCollection.id, asset)
        
        // 更新历史记录中的收藏状态
        updateHistoryItem(assetId, { bookmarked: true })
        
        toast({
          title: "收藏成功",
          description: `素材已添加到"${defaultCollection.name}"`,
        })
      } else {
        toast({
          title: "收藏失败",
          description: "请先创建收藏夹",
          variant: "destructive"
        })
      }
    }
  }

  return (
    <Card className="bg-glass border-dark-lighter overflow-hidden">
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              历史
            </TabsTrigger>
            <TabsTrigger value="collections" className="flex items-center gap-2">
              <Bookmark className="h-4 w-4" />
              收藏
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="history" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">最近生成</h3>
              <Button variant="ghost" size="sm" onClick={handleClearHistory}>
                清除历史
              </Button>
            </div>
            
            {/* 搜索和筛选组件 */}
            <SearchFilter
              onSearch={setSearchQuery}
              onFilterChange={setFilters}
              className="mb-4"
            />
            
            {/* 搜索结果统计 */}
            {searchQuery || Object.values(filters).some(f => f && f !== 'newest') ? (
              <div className="flex items-center justify-between text-sm text-light-dark mb-4">
                <span>
                  找到 {filteredHistory.length} 个结果
                  {searchQuery && (
                    <span className="ml-2">搜索: "{searchQuery}"</span>
                  )}
                </span>
                {filteredHistory.length > 0 && (
                  <span>排序: {filters.sortBy === 'oldest' ? '最旧优先' : 
                           filters.sortBy === 'most-viewed' ? '最多查看' : 
                           filters.sortBy === 'most-liked' ? '最多收藏' : '最新优先'}</span>
                )}
              </div>
            ) : null}
            
            <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hidden">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-8 text-light-dark">
                  {history.length === 0 ? (
                    <>
                      <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>还没有生成历史记录</p>
                    </>
                  ) : (
                    <>
                      <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>没有找到匹配的结果</p>
                      <Button variant="ghost" size="sm" onClick={() => {
                        setSearchQuery('')
                        setFilters({ assetType: '', style: '', dateRange: '', sortBy: 'newest' })
                      }} className="mt-2">
                        清除筛选条件
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <AnimatePresence>
                  {filteredHistory.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className={`history-item p-3 rounded-lg flex items-center cursor-pointer ${
                        activeHistoryItem === item.id ? 'active' : ''
                      }`}
                      onClick={() => {
                        setActiveHistoryItem(item.id)
                        // 转换为 GenerationHistoryItem 格式
                        const historyItem: GenerationHistoryItem = {
                          id: item.id,
                          prompt: item.prompt,
                          assetType: item.params.assetType,
                          style: item.params.style,
                          imageUrl: item.imageUrl,
                          timestamp: item.timestamp,
                          params: item.params
                        }
                        onHistoryItemClick?.(historyItem)
                      }}
                    >
                      <div className="w-16 h-16 bg-dark-light rounded-lg flex items-center justify-center overflow-hidden mr-4">
                        {item.imageUrl && (
                          <img 
                            src={item.imageUrl} 
                            alt="历史项" 
                            className="max-w-full max-h-full object-cover" 
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.params.assetType}</p>
                        <p className="text-xs text-light-dark truncate" title={item.prompt}>
                          {item.prompt.length > 30 ? item.prompt.substring(0, 30) + '...' : item.prompt}
                        </p>
                        <p className="text-xs text-light-dark">{formatTime(item.timestamp)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation()
                            const historyItem: GenerationHistoryItem = {
                              id: item.id,
                              prompt: item.prompt,
                              imageUrl: item.imageUrl,
                              timestamp: item.timestamp,
                              params: item.params,
                              assetType: item.params.assetType,
                              style: item.params.style
                            };
                            handleDownload(historyItem)
                          }}
                          className="tooltip"
                        >
                          <Download className="h-4 w-4 text-light-dark hover:text-primary" />
                          <span className="tooltip-text">下载素材</span>
                        </Button>
                        
                        <CollectionDialog asset={item}>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="tooltip"
                          >
                            <Folder className="h-4 w-4 text-light-dark hover:text-primary" />
                            <span className="tooltip-text">管理收藏</span>
                          </Button>
                        </CollectionDialog>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation()
                            const historyItem: GenerationHistoryItem = {
                              id: item.id,
                              prompt: item.prompt,
                              imageUrl: item.imageUrl,
                              timestamp: item.timestamp,
                              params: item.params,
                              assetType: item.params.assetType,
                              style: item.params.style
                            };
                            toggleHistoryBookmark(historyItem.id, item.bookmarked || false, historyItem)
                          }}
                          className="tooltip"
                        >
                          <Star className={`h-4 w-4 ${item.bookmarked ? 'fill-current text-primary' : 'text-light-dark'}`} />
                          <span className="tooltip-text">
                            {item.bookmarked ? '取消收藏' : '快速收藏'}
                          </span>
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="collections" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">我的收藏</h3>
              <Button variant="ghost" size="sm" onClick={handleCreateCollection}>
                <Plus className="h-4 w-4 mr-1" />
                创建收藏
              </Button>
            </div>
            
            <div className="space-y-3">
              {collections.length === 0 ? (
                <div className="text-center py-8 text-light-dark">
                  <Bookmark className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>还没有收藏夹</p>
                </div>
              ) : (
                <>
                  {collections.map((collection) => (
                    <motion.div
                      key={collection.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ x: 5 }}
                      className={`p-3 rounded-lg bg-dark-light flex items-center justify-between cursor-pointer ${
                        activeCollection === collection.id ? 'border border-primary' : ''
                      }`}
                      onClick={() => setActiveCollection(collection.id)}
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center mr-3">
                          <Folder className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{collection.name}</p>
                          <p className="text-xs text-light-dark">{collection.assets.length}个素材</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {/* 显示选中收藏夹的素材列表 */}
                  {activeCollection && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-light-dark">
                          收藏的素材
                        </h4>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setActiveCollection(null)}
                          className="text-xs"
                        >
                          收起
                        </Button>
                      </div>
                      
                      <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-hidden">
                        {(() => {
                          const selectedCollection = collections.find(c => c.id === activeCollection);
                          if (!selectedCollection || selectedCollection.assets.length === 0) {
                            return (
                              <div className="text-center py-6 text-light-dark text-sm">
                                <Folder className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p>这个收藏夹还没有素材</p>
                              </div>
                            );
                          }
                          
                          return selectedCollection.assets.map((asset, index) => (
                            <motion.div
                              key={`${asset.id}-${index}`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="p-2 rounded-lg bg-dark border border-dark-lighter flex items-center cursor-pointer hover:bg-dark-lighter"
                              onClick={() => {
                                // 转换为 GenerationHistoryItem 格式
                                const historyItem: GenerationHistoryItem = {
                                  id: asset.id,
                                  prompt: asset.prompt || '',
                                  imageUrl: asset.imageUrl || '',
                                  timestamp: asset.timestamp || Date.now(),
                                  params: asset.params || { assetType: 'unknown', style: 'unknown' },
                                  assetType: asset.params?.assetType || 'unknown',
                                  style: asset.params?.style || 'unknown'
                                };
                                onHistoryItemClick?.(historyItem);
                              }}
                            >
                              <div className="w-12 h-12 bg-dark rounded flex items-center justify-center overflow-hidden mr-3">
                                {asset.imageUrl && (
                                  <img 
                                    src={asset.imageUrl} 
                                    alt="收藏项" 
                                    className="max-w-full max-h-full object-cover" 
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">
                                  {asset.params?.assetType || '未知类型'}
                                </p>
                                <p className="text-xs text-light-dark truncate" title={asset.prompt}>
                                  {asset.prompt?.length > 25 ? asset.prompt.substring(0, 25) + '...' : asset.prompt || '无描述'}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    const historyItem: GenerationHistoryItem = {
                                      id: asset.id,
                                      prompt: asset.prompt || '',
                                      imageUrl: asset.imageUrl || '',
                                      timestamp: asset.timestamp || Date.now(),
                                      params: asset.params || { assetType: 'unknown', style: 'unknown' },
                                      assetType: asset.params?.assetType || 'unknown',
                                      style: asset.params?.style || 'unknown'
                                    };
                                    handleDownload(historyItem)
                                  }}
                                  className="h-6 w-6 p-0 opacity-0 hover:opacity-100 transition-opacity"
                                >
                                  <Download className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 opacity-0 hover:opacity-100 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm('确定要从收藏夹中移除这个素材吗？')) {
                                      removeFromCollection(selectedCollection.id, asset.id);
                                    }
                                  }}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </motion.div>
                          ));
                        })()}
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* 下载对话框 */}
      {showDownloadDialog && selectedAsset && (
        <DownloadDialog
          isOpen={showDownloadDialog}
          onClose={() => setShowDownloadDialog(false)}
          imageUrl={selectedAsset.imageUrl}
          assetName={`${selectedAsset.assetType}-${selectedAsset.id}`}
        />
      )}
    </Card>
  )
}