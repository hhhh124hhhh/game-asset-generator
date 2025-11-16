'use client'

import { useState, useCallback } from 'react'
import { AssetGenerationParams, ApiError } from '@/types'
import { generateGameAsset } from '@/lib/api'

export function usePollinationsApi() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [lastGeneratedUrl, setLastGeneratedUrl] = useState<string | null>(null)

  // 生成游戏素材
  const generateAsset = useCallback(async (params: AssetGenerationParams): Promise<string> => {
    setIsGenerating(true)
    setError(null)

    try {
      const imageUrl = await generateGameAsset(params)
      setLastGeneratedUrl(imageUrl)
      return imageUrl
    } catch (err) {
      const apiError: ApiError = err as ApiError
      setError(apiError)
      throw apiError
    } finally {
      setIsGenerating(false)
    }
  }, [])

  // 重置错误状态
  const resetError = useCallback(() => {
    setError(null)
  }, [])

  // 重置生成状态
  const resetGeneration = useCallback(() => {
    setIsGenerating(false)
    setError(null)
    setLastGeneratedUrl(null)
  }, [])

  return {
    isGenerating,
    error,
    lastGeneratedUrl,
    generateAsset,
    resetError,
    resetGeneration
  }
}