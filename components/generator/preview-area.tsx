'use client'

import { useState, forwardRef, useImperativeHandle, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AssetGenerationParams, GenerationHistoryItem } from '@/types'
import { usePollinationsApi } from '@/hooks/use-pollinations-api'
import { useGenerationHistory } from '@/hooks/use-generation-history'
import { useToast } from '@/components/ui/use-toast'
import { DownloadDialog } from './download-dialog'
import { 
  Eye, 
  RefreshCw, 
  Download, 
  Bookmark, 
  ZoomIn, 
  ZoomOut, 
  Maximize2,
  Sparkles 
} from 'lucide-react'

interface PreviewAreaProps {
  params: AssetGenerationParams
  selectedHistoryItem?: GenerationHistoryItem | null
}

export interface PreviewAreaRef {
  handleGenerate: () => void
}

export const PreviewArea = forwardRef<PreviewAreaRef, PreviewAreaProps>(
  ({ params, selectedHistoryItem }, ref) => {
    const [currentImage, setCurrentImage] = useState<string | null>(null)
    const [zoomLevel, setZoomLevel] = useState(1)
    const [showPreviewModal, setShowPreviewModal] = useState(false)
    const [showDownloadDialog, setShowDownloadDialog] = useState(false)
    
    const { isGenerating, generateAsset, error, resetError } = usePollinationsApi()
    const { addToHistory } = useGenerationHistory()
    const { toast } = useToast()

    // 当选中的历史记录项改变时，更新当前图片
    useEffect(() => {
      if (selectedHistoryItem) {
        setCurrentImage(selectedHistoryItem.imageUrl)
      }
    }, [selectedHistoryItem])

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      handleGenerate
    }))

    // 生成图像
    const handleGenerate = async () => {
      try {
        resetError()
        
        // 构建完整的提示词
        const fullPrompt = params.prompt || `高质量${params.style}风格的${params.assetType}，游戏素材，细节丰富`
        const generationParams = {
          ...params,
          prompt: fullPrompt
        }
        
        // 生成图像
        const imageUrl = await generateAsset(generationParams)
        setCurrentImage(imageUrl)
        
        // 添加到历史记录
        const asset = {
          id: Date.now().toString(),
          prompt: fullPrompt,
          params: generationParams,
          imageUrl,
          timestamp: Date.now(),
          bookmarked: false
        }
        
        addToHistory(asset)
        
        toast({
          title: "生成成功",
          description: "游戏素材已成功生成！",
        })
      } catch (err) {
        toast({
          title: "生成失败",
          description: "无法生成游戏素材，请重试。",
          variant: "destructive",
        })
      }
    }

    // 下载图像 - 打开下载对话框
    const handleDownload = () => {
      if (currentImage) {
        setShowDownloadDialog(true)
      } else {
        toast({
          title: "无法下载",
          description: "请先生成游戏素材",
          variant: "destructive",
        })
      }
    }

    // 添加到收藏
    const handleBookmark = () => {
      if (currentImage) {
        // 这里应该调用收藏功能
        toast({
          title: "已收藏",
          description: "游戏素材已添加到收藏夹",
        })
      }
    }

    // 缩放控制
    const handleZoomIn = () => {
      setZoomLevel(prev => Math.min(prev + 0.1, 2))
    }

    const handleZoomOut = () => {
      setZoomLevel(prev => Math.max(prev - 0.1, 0.5))
    }

    const handleResetZoom = () => {
      setZoomLevel(1)
    }

    return (
      <>
        <div className="space-y-6">
          {/* 预览区域 */}
          <Card className="bg-glass border-dark-lighter overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold flex items-center">
                  <Eye className="mr-2 h-5 w-5 text-primary" />
                  素材预览
                </h2>
                
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                  >
                    <RefreshCw className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  </Button>
                  
                  <Button variant="ghost" size="icon" onClick={handleDownload} disabled={!currentImage}>
                    <Download className="h-4 w-4" />
                  </Button>
                  
                  <Button variant="ghost" size="icon" onClick={handleBookmark} disabled={!currentImage}>
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            
            <div className="relative w-full aspect-square md:aspect-square lg:aspect-square bg-dark-light rounded-lg flex items-center justify-center overflow-hidden border border-dark-lighter">
              {!currentImage && !isGenerating && (
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center p-4"
                >
                  <Sparkles className="h-12 w-12 md:h-16 md:w-16 text-light-dark mb-4 animate-pulse" />
                  <p className="text-light-dark text-center text-sm md:text-base">选择素材类型和参数，然后点击生成</p>
                </div>
              )}
              
              {isGenerating && (
                <div 
                  className="absolute inset-0 bg-dark bg-opacity-70 flex items-center justify-center"
                >
                  <div className="flex flex-col items-center p-4">
                    <div className="loading-spinner mb-3"></div>
                    <p className="text-light-dark text-sm md:text-base">正在生成你的素材...</p>
                    <p className="text-light-dark text-xs mt-2">这可能需要几秒钟时间</p>
                  </div>
                </div>
              )}
              
              {currentImage && !isGenerating && (
                <div 
                  className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5"
                >
                  <img 
                    src={currentImage} 
                    alt="生成的素材" 
                    className="max-w-full max-h-full object-contain generated-image cursor-pointer transition-all duration-500 shadow-lg"
                    style={{ transform: `scale(${zoomLevel})` }}
                    onClick={() => setShowPreviewModal(true)}
                    onLoad={() => console.log('图像加载完成:', currentImage)}
                    onError={(e) => {
                      console.error('图像加载失败:', currentImage)
                      // 如果图像加载失败，显示错误信息
                      toast({
                        title: "图像加载失败",
                        description: "无法显示生成的图像，请重试。",
                        variant: "destructive",
                      })
                    }}
                  />
                  <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    点击放大
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-4 md:mt-6 flex flex-col md:flex-row md:justify-between gap-4">
              <div className="flex items-center justify-center md:justify-start space-x-2 md:space-x-4">
                <Button variant="ghost" size="sm" onClick={handleZoomIn}>
                  <ZoomIn className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">放大</span>
                </Button>
                
                <Button variant="ghost" size="sm" onClick={handleZoomOut}>
                  <ZoomOut className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">缩小</span>
                </Button>
                
                <Button variant="ghost" size="sm" onClick={handleResetZoom}>
                  <Maximize2 className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">重置</span>
                </Button>
              </div>
              
              <div className="flex items-center justify-center md:justify-end space-x-2">
                <span className="text-light-dark text-sm">分辨率:</span>
                <Select value={params.resolution} onValueChange={() => {}}>
                  <SelectTrigger className="w-24 md:w-32 bg-dark-lighter text-light-dark border-dark-light text-xs md:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="512x512">512×512</SelectItem>
                    <SelectItem value="768x768">768×768</SelectItem>
                    <SelectItem value="1024x1024">1024×1024</SelectItem>
                    <SelectItem value="1024x1536">1024×1536</SelectItem>
                    <SelectItem value="1536x1024">1536×1024</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {error && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive">
                <p>生成失败: {error.message}</p>
              </div>
            )}
          </div>
        </Card>
        
        {/* 下载对话框 */}
        <DownloadDialog
          isOpen={showDownloadDialog}
          onClose={() => setShowDownloadDialog(false)}
          imageUrl={currentImage}
          assetName={`game-asset-${params.assetType.toLowerCase()}`}
        />
      </div>
    </>
  )
})

PreviewArea.displayName = "PreviewArea"