'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Search, Filter, X, Grid3X3, List } from 'lucide-react'

interface SearchFilterProps {
  onSearch: (query: string) => void
  onFilterChange: (filters: SearchFilters) => void
  onViewModeChange?: (viewMode: 'grid' | 'list') => void
  viewMode?: 'grid' | 'list'
  className?: string
}

export interface SearchFilters {
  assetType: string
  style: string
  dateRange: string
  sortBy: string
}

export function SearchFilter({ 
  onSearch, 
  onFilterChange, 
  onViewModeChange, 
  viewMode = 'grid',
  className = '' 
}: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    assetType: '',
    style: '',
    dateRange: '',
    sortBy: 'newest'
  })

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    onSearch(query)
  }

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const clearFilters = () => {
    const clearedFilters = {
      assetType: '',
      style: '',
      dateRange: '',
      sortBy: 'newest'
    }
    setFilters(clearedFilters)
    onFilterChange(clearedFilters)
  }

  const hasActiveFilters = Object.values(filters).some(value => 
    value && value !== 'newest'
  )

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 搜索栏和基本操作 */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* 搜索输入框 */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-dark h-4 w-4" />
          <Input
            type="text"
            placeholder="搜索素材、提示词、标签..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 pr-4 bg-dark-lighter border-dark-light focus:bg-dark-light transition-all"
          />
        </div>
        
        {/* 操作按钮组 */}
        <div className="flex gap-2">
          {/* 筛选按钮 */}
          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            {hasActiveFilters && (
              <span className="w-2 h-2 bg-primary rounded-full"></span>
            )}
            <span className="hidden sm:inline">筛选</span>
          </Button>
          
          {/* 清除筛选 */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">清除</span>
            </Button>
          )}
          
          {/* 视图切换 */}
          {onViewModeChange && (
            <div className="flex border border-dark-light rounded-md overflow-hidden">
              <Button
                variant={viewMode === 'grid' ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewModeChange('grid')}
                className="rounded-none border-r border-dark-light"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewModeChange('list')}
                className="rounded-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 筛选器面板 */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <Card className="bg-dark-lighter border-dark-light p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 素材类型筛选 */}
              <div>
                <label className="text-sm font-medium text-light-dark mb-2 block">
                  素材类型
                </label>
                <Select
                  value={filters.assetType}
                  onValueChange={(value) => handleFilterChange('assetType', value)}
                >
                  <SelectTrigger className="w-full bg-dark border-dark-light">
                    <SelectValue placeholder="所有类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">所有类型</SelectItem>
                    <SelectItem value="角色">角色</SelectItem>
                    <SelectItem value="道具物品">道具物品</SelectItem>
                    <SelectItem value="环境场景">环境场景</SelectItem>
                    <SelectItem value="UI元素">UI元素</SelectItem>
                    <SelectItem value="特效粒子">特效粒子</SelectItem>
                    <SelectItem value="角色部件">角色部件</SelectItem>
                    <SelectItem value="图标徽章">图标徽章</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 风格筛选 */}
              <div>
                <label className="text-sm font-medium text-light-dark mb-2 block">
                  风格
                </label>
                <Select
                  value={filters.style}
                  onValueChange={(value) => handleFilterChange('style', value)}
                >
                  <SelectTrigger className="w-full bg-dark border-dark-light">
                    <SelectValue placeholder="所有风格" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">所有风格</SelectItem>
                    <SelectItem value="Fantasy">奇幻</SelectItem>
                    <SelectItem value="Sci-Fi">科幻</SelectItem>
                    <SelectItem value="Cartoon">卡通</SelectItem>
                    <SelectItem value="Pixel Art">像素艺术</SelectItem>
                    <SelectItem value="Realistic">写实</SelectItem>
                    <SelectItem value="Steampunk">蒸汽朋克</SelectItem>
                    <SelectItem value="Anime">动漫</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 时间范围筛选 */}
              <div>
                <label className="text-sm font-medium text-light-dark mb-2 block">
                  时间范围
                </label>
                <Select
                  value={filters.dateRange}
                  onValueChange={(value) => handleFilterChange('dateRange', value)}
                >
                  <SelectTrigger className="w-full bg-dark border-dark-light">
                    <SelectValue placeholder="全部时间" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">全部时间</SelectItem>
                    <SelectItem value="today">今天</SelectItem>
                    <SelectItem value="week">本周</SelectItem>
                    <SelectItem value="month">本月</SelectItem>
                    <SelectItem value="year">今年</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 排序方式 */}
              <div>
                <label className="text-sm font-medium text-light-dark mb-2 block">
                  排序方式
                </label>
                <Select
                  value={filters.sortBy}
                  onValueChange={(value) => handleFilterChange('sortBy', value)}
                >
                  <SelectTrigger className="w-full bg-dark border-dark-light">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">最新优先</SelectItem>
                    <SelectItem value="oldest">最旧优先</SelectItem>
                    <SelectItem value="most-viewed">最多查看</SelectItem>
                    <SelectItem value="most-liked">最多收藏</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  )
}