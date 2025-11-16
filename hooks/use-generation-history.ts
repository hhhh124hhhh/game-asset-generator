'use client'

import { useState, useEffect } from 'react'
import { GeneratedAsset } from '@/types'
import { 
  getGenerationHistory, 
  addToHistory as saveToHistory, 
  removeFromHistory as deleteFromHistory,
  clearHistory as clearAllHistory,
  saveGenerationHistory
} from '@/lib/storage'

export function useGenerationHistory() {
  const [history, setHistory] = useState<GeneratedAsset[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // 初始化时加载历史记录
  useEffect(() => {
    setHistory(getGenerationHistory())
    setIsLoading(false)
  }, [])

  // 添加到历史记录
  const addToHistory = (asset: GeneratedAsset) => {
    saveToHistory(asset)
    setHistory(getGenerationHistory())
  }

  // 从历史记录中删除
  const removeFromHistory = (assetId: string) => {
    deleteFromHistory(assetId)
    setHistory(getGenerationHistory())
  }

  // 清空历史记录
  const clearHistory = () => {
    clearAllHistory()
    setHistory([])
  }

  // 根据ID获取历史记录项
  const getHistoryItem = (id: string) => {
    return history.find(item => item.id === id)
  }

  // 根据素材类型筛选历史记录
  const filterByAssetType = (assetType: string) => {
    return history.filter(item => item.params.assetType === assetType)
  }

  // 根据时间范围筛选历史记录
  const filterByTimeRange = (startTime: number, endTime: number) => {
    return history.filter(item => 
      item.timestamp >= startTime && item.timestamp <= endTime
    )
  }

  // 搜索历史记录
  const searchHistory = (query: string) => {
    if (!query.trim()) return history
    
    const lowerQuery = query.toLowerCase()
    return history.filter(item => 
      item.prompt.toLowerCase().includes(lowerQuery) ||
      item.params.assetType.toLowerCase().includes(lowerQuery) ||
      item.params.style.toLowerCase().includes(lowerQuery)
    )
  }

  // 更新历史记录项
  const updateHistoryItem = (id: string, updates: Partial<GeneratedAsset>) => {
    const currentHistory = getGenerationHistory()
    const itemIndex = currentHistory.findIndex(item => item.id === id)
    
    if (itemIndex !== -1) {
      currentHistory[itemIndex] = { ...currentHistory[itemIndex], ...updates }
      saveGenerationHistory(currentHistory)
      setHistory(currentHistory)
    }
  }

  return {
    history,
    isLoading,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getHistoryItem,
    filterByAssetType,
    filterByTimeRange,
    searchHistory,
    updateHistoryItem
  }
}