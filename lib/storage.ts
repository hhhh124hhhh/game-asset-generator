import { GeneratedAsset, AssetCollection, UserPreferences } from '@/types'

const STORAGE_KEYS = {
  GENERATION_HISTORY: 'game-asset-generator-history',
  ASSET_COLLECTIONS: 'game-asset-generator-collections',
  USER_PREFERENCES: 'game-asset-generator-preferences'
}

/**
 * 获取生成历史记录
 * @returns 历史记录数组
 */
export function getGenerationHistory(): GeneratedAsset[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GENERATION_HISTORY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to retrieve generation history:', error)
    return []
  }
}

/**
 * 保存生成历史记录
 * @param history 历史记录数组
 */
export function saveGenerationHistory(history: GeneratedAsset[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEYS.GENERATION_HISTORY, JSON.stringify(history))
  } catch (error) {
    console.error('Failed to save generation history:', error)
  }
}

/**
 * 添加到生成历史记录
 * @param asset 生成的素材
 */
export function addToHistory(asset: GeneratedAsset): void {
  const history = getGenerationHistory()
  
  // 检查是否已存在相同ID的记录，存在则更新
  const existingIndex = history.findIndex(item => item.id === asset.id)
  if (existingIndex !== -1) {
    history[existingIndex] = asset
  } else {
    // 添加到开头
    history.unshift(asset)
  }
  
  // 限制历史记录数量为100条
  if (history.length > 100) {
    history.splice(100)
  }
  
  saveGenerationHistory(history)
}

/**
 * 从历史记录中删除
 * @param assetId 素材ID
 */
export function removeFromHistory(assetId: string): void {
  const history = getGenerationHistory()
  const filteredHistory = history.filter(item => item.id !== assetId)
  saveGenerationHistory(filteredHistory)
}

/**
 * 清空历史记录
 */
export function clearHistory(): void {
  saveGenerationHistory([])
}

/**
 * 获取收藏夹列表
 * @returns 收藏夹数组
 */
export function getCollections(): AssetCollection[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ASSET_COLLECTIONS)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to retrieve collections:', error)
    return []
  }
}

/**
 * 保存收藏夹列表
 * @param collections 收藏夹数组
 */
export function saveCollections(collections: AssetCollection[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEYS.ASSET_COLLECTIONS, JSON.stringify(collections))
  } catch (error) {
    console.error('Failed to save collections:', error)
  }
}

/**
 * 添加到收藏夹
 * @param collectionId 收藏夹ID
 * @param asset 素材对象
 */
export function addToCollection(collectionId: string, asset: GeneratedAsset): void {
  const collections = getCollections()
  const collectionIndex = collections.findIndex(c => c.id === collectionId)
  
  if (collectionIndex === -1) return
  
  // 检查素材是否已在收藏夹中
  const existingAssetIndex = collections[collectionIndex].assets.findIndex(a => a.id === asset.id)
  if (existingAssetIndex === -1) {
    // 添加到收藏夹开头
    collections[collectionIndex].assets.unshift(asset)
    saveCollections(collections)
    
    // 更新素材的收藏状态
    const history = getGenerationHistory()
    const assetIndex = history.findIndex(a => a.id === asset.id)
    if (assetIndex !== -1) {
      history[assetIndex].bookmarked = true
      saveGenerationHistory(history)
    }
  }
}

/**
 * 从收藏夹中移除
 * @param collectionId 收藏夹ID
 * @param assetId 素材ID
 */
export function removeFromCollection(collectionId: string, assetId: string): void {
  const collections = getCollections()
  const collectionIndex = collections.findIndex(c => c.id === collectionId)
  
  if (collectionIndex === -1) return
  
  collections[collectionIndex].assets = collections[collectionIndex].assets.filter(a => a.id !== assetId)
  saveCollections(collections)
  
  // 更新素材的收藏状态
  const history = getGenerationHistory()
  const assetIndex = history.findIndex(a => a.id === assetId)
  if (assetIndex !== -1) {
    history[assetIndex].bookmarked = false
    saveGenerationHistory(history)
  }
}

/**
 * 创建新收藏夹
 * @param name 收藏夹名称
 * @param description 收藏夹描述
 * @returns 新创建的收藏夹ID
 */
export function createCollection(name: string, description = ''): string {
  const collections = getCollections()
  const newCollection: AssetCollection = {
    id: Date.now().toString(),
    name,
    description,
    assets: [],
    created: Date.now()
  }
  
  collections.push(newCollection)
  saveCollections(collections)
  return newCollection.id
}

/**
 * 删除收藏夹
 * @param collectionId 收藏夹ID
 */
export function deleteCollection(collectionId: string): void {
  const collections = getCollections()
  const filteredCollections = collections.filter(c => c.id !== collectionId)
  saveCollections(filteredCollections)
}

/**
 * 获取用户偏好设置
 * @returns 用户偏好设置
 */
export function getUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') return {
    defaultStyle: 'Fantasy',
    defaultResolution: '768x768',
    autoSaveHistory: true
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)
    return stored ? JSON.parse(stored) : {
      defaultStyle: 'Fantasy',
      defaultResolution: '768x768',
      autoSaveHistory: true
    }
  } catch (error) {
    console.error('Failed to retrieve user preferences:', error)
    return {
      defaultStyle: 'Fantasy',
      defaultResolution: '768x768',
      autoSaveHistory: true
    }
  }
}

/**
 * 保存用户偏好设置
 * @param preferences 用户偏好设置
 */
export function saveUserPreferences(preferences: UserPreferences): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences))
  } catch (error) {
    console.error('Failed to save user preferences:', error)
  }
}

/**
 * 下载图像
 * @param imageUrl 图像URL
 * @param filename 文件名
 * @param format 文件格式
 */
export function downloadImage(imageUrl: string, filename: string, format = 'png'): void {
  // 创建临时链接元素
  const link = document.createElement('a')
  link.href = imageUrl
  link.download = `${filename}.${format}`
  link.target = '_blank'
  
  // 添加到DOM并触发点击
  document.body.appendChild(link)
  link.click()
  
  // 清理
  document.body.removeChild(link)
}