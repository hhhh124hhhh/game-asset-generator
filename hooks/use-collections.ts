'use client'

import { useState, useEffect } from 'react'
import { AssetCollection, GeneratedAsset } from '@/types'
import { 
  getCollections as loadCollections,
  saveCollections as storeCollections,
  addToCollection as addAssetToCollection,
  removeFromCollection as removeAssetFromCollection,
  createCollection as createNewCollection,
  deleteCollection as deleteCollectionById
} from '@/lib/storage'

export function useCollections() {
  const [collections, setCollections] = useState<AssetCollection[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // 初始化时加载收藏夹
  useEffect(() => {
    const loadedCollections = loadCollections()
    
    // 如果没有收藏夹，创建默认收藏夹
    if (loadedCollections.length === 0) {
      createNewCollection('默认收藏', '系统默认收藏夹')
      setCollections(loadCollections())
    } else {
      setCollections(loadedCollections)
    }
    
    setIsLoading(false)
  }, [])

  // 添加到收藏夹
  const addToCollection = (collectionId: string, asset: GeneratedAsset) => {
    addAssetToCollection(collectionId, asset)
    // 强制重新加载收藏夹状态
    const updatedCollections = loadCollections()
    setCollections(updatedCollections)
  }

  // 从收藏夹中移除
  const removeFromCollection = (collectionId: string, assetId: string) => {
    removeAssetFromCollection(collectionId, assetId)
    // 强制重新加载收藏夹状态
    const updatedCollections = loadCollections()
    setCollections(updatedCollections)
  }

  // 创建新收藏夹
  const createCollection = (name: string, description = ''): string => {
    const id = createNewCollection(name, description)
    // 强制重新加载收藏夹状态
    const updatedCollections = loadCollections()
    setCollections(updatedCollections)
    return id
  }

  // 删除收藏夹
  const deleteCollection = (collectionId: string) => {
    deleteCollectionById(collectionId)
    // 强制重新加载收藏夹状态
    const updatedCollections = loadCollections()
    setCollections(updatedCollections)
  }

  // 根据ID获取收藏夹
  const getCollection = (id: string) => {
    return collections.find(collection => collection.id === id)
  }

  // 获取收藏夹中的素材
  const getCollectionAssets = (collectionId: string) => {
    const collection = getCollection(collectionId)
    return collection ? collection.assets : []
  }

  // 搜索收藏夹
  const searchCollections = (query: string) => {
    if (!query.trim()) return collections
    
    const lowerQuery = query.toLowerCase()
    return collections.filter(collection => 
      collection.name.toLowerCase().includes(lowerQuery) ||
      collection.description.toLowerCase().includes(lowerQuery)
    )
  }

  // 检查素材是否在特定收藏夹中
  const isAssetInCollection = (collectionId: string, assetId: string) => {
    const collection = getCollection(collectionId)
    if (!collection) return false
    
    return collection.assets.some(asset => asset.id === assetId)
  }

  // 获取素材所在的所有收藏夹
  const getAssetCollections = (assetId: string) => {
    return collections.filter(collection => 
      isAssetInCollection(collection.id, assetId)
    )
  }

  return {
    collections,
    isLoading,
    addToCollection,
    removeFromCollection,
    createCollection,
    deleteCollection,
    getCollection,
    getCollectionAssets,
    searchCollections,
    isAssetInCollection,
    getAssetCollections
  }
}