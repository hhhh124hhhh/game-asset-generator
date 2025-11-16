'use client'

import { useState, useRef } from 'react'
import { AssetTypeSelector } from './asset-type-selector'
import { EnhancedParameterPanel } from './enhanced-parameter-panel'
import { EnhancedPreviewArea } from './enhanced-preview-area'
import { HistoryCollectionPanel } from './history-collection-panel'
import { AssetGenerationParams, GenerationHistoryItem } from '@/types'

export function EnhancedGeneratorLayout() {
  const [currentParams, setCurrentParams] = useState<AssetGenerationParams & {
    referenceImage?: string
    img2imgStrength?: number
    controlNetType?: string
    generationMode?: 'text2img' | 'img2img'
  }>({
    assetType: 'character',
    style: 'fantasy',
    detailLevel: 8,
    colorPalette: 'vibrant',
    lighting: 'dynamic',
    aspectRatio: '1:1',
    resolution: '768x768',
    prompt: '',
    autoTranslate: true,
    generationMode: 'text2img',
    img2imgStrength: 0.7,
    controlNetType: 'canny'
  })

  const [selectedHistoryItem, setSelectedHistoryItem] = useState<GenerationHistoryItem | null>(null)

  const previewAreaRef = useRef<{ handleGenerate: () => void }>(null)
  const mobilePreviewAreaRef = useRef<{ handleGenerate: () => void }>(null)

  const updateParams = (newParams: Partial<typeof currentParams>) => {
    setCurrentParams(prev => ({
      ...prev,
      ...newParams
    }))
  }

  const triggerGenerate = () => {
    const isMobile = window.innerWidth < 1024
    if (isMobile) {
      mobilePreviewAreaRef.current?.handleGenerate()
    } else {
      previewAreaRef.current?.handleGenerate()
    }
  }

  return (
    <div className="flex flex-col h-full min-h-screen">
      {/* 桌面端布局 */}
      <div className="hidden lg:flex gap-6 h-full">
        <div className="flex gap-6 w-full">
          {/* 左侧边栏 - 素材类型选择 */}
          <div className="lg:w-1/6">
            <AssetTypeSelector 
              selectedType={currentParams.assetType}
              onSelectType={(assetType) => updateParams({ assetType })}
            />
          </div>

          {/* 中间区域 - 预览区 + 历史记录 */}
          <div className="lg:w-2/4 flex flex-col gap-6">
            <EnhancedPreviewArea 
              params={currentParams} 
              ref={previewAreaRef}
              selectedHistoryItem={selectedHistoryItem}
            />
            <HistoryCollectionPanel 
              onHistoryItemClick={setSelectedHistoryItem}
            />
          </div>

          {/* 右侧边栏 - 参数调整 */}
          <div className="lg:w-5/12">
            <EnhancedParameterPanel 
              params={currentParams}
              onUpdateParams={updateParams}
              onGenerate={triggerGenerate}
            />
          </div>
        </div>
      </div>

      {/* 移动端布局 */}
      <div className="lg:hidden">
        <div className="space-y-4 px-4 pb-6">
          {/* 素材类型选择 - 移动端顶部标签式导航 */}
          <div className="sticky top-16 z-30 bg-glass backdrop-blur-lg rounded-lg p-2 shadow-lg">
            <AssetTypeSelector 
              selectedType={currentParams.assetType}
              onSelectType={(assetType) => updateParams({ assetType })}
            />
          </div>
          
          {/* 预览区域 - 移动端优化 */}
          <div className="bg-glass rounded-lg p-4 shadow-lg">
            <EnhancedPreviewArea 
              params={currentParams} 
              ref={mobilePreviewAreaRef}
              selectedHistoryItem={selectedHistoryItem}
            />
          </div>
          
          {/* 参数调整 - 移动端可折叠 */}
          <div className="bg-glass rounded-lg shadow-lg">
            <EnhancedParameterPanel 
              params={currentParams}
              onUpdateParams={updateParams}
              onGenerate={triggerGenerate}
              isMobile={true}
            />
          </div>
          
          {/* 历史记录 - 移动端底部 */}
          <div className="bg-glass rounded-lg p-4 shadow-lg">
            <HistoryCollectionPanel 
              onHistoryItemClick={setSelectedHistoryItem}
            />
          </div>
        </div>
      </div>
    </div>
  )
}