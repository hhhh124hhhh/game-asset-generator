'use client'

import { useState, forwardRef, useImperativeHandle, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  Sparkles,
  Image as ImageIcon,
  Settings,
  Sliders
} from 'lucide-react'

interface EnhancedPreviewAreaProps {
  params: AssetGenerationParams & {
    referenceImage?: string
    img2imgStrength?: number
    controlNetType?: string
    generationMode?: 'text2img' | 'img2img'
  }
  selectedHistoryItem?: GenerationHistoryItem | null
}

export interface EnhancedPreviewAreaRef {
  handleGenerate: () => void
}

export const EnhancedPreviewArea = forwardRef<EnhancedPreviewAreaRef, EnhancedPreviewAreaProps>(
  ({ params, selectedHistoryItem }, ref) => {
    const [currentImage, setCurrentImage] = useState<string | null>(null)
    const [zoomLevel, setZoomLevel] = useState(1)
    const [showPreviewModal, setShowPreviewModal] = useState(false)
    const [showDownloadDialog, setShowDownloadDialog] = useState(false)
    const [activeTab, setActiveTab] = useState<'preview' | 'compare'>('preview')
    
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
        let fullPrompt = params.prompt
        if (!fullPrompt && params.generationMode === 'text2img') {
          fullPrompt = `高质量${params.style}风格的${params.assetType}，游戏素材，细节丰富`
        }
        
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
          prompt: fullPrompt || '图像生成图像',
          params: generationParams,
          imageUrl,
          timestamp: Date.now(),
          bookmarked: false
        }
        
        addToHistory(asset)
        
        toast({
          title: "生成成功",
          description: `${params.generationMode === 'img2img' ? '基于参考图' : ''}游戏素材已成功生成！`,
        })
      } catch (err) {
        toast({
          title: "生成失败",
          description: "无法生成游戏素材，请重试。",
          variant: "destructive",
        })
      }
    }

    // 下载图像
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
          {/* 预览区域头部 */}
          <Card className="bg-glass border-dark-lighter overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold flex items-center">
                  <Eye className="mr-2 h-5 w-5 text-primary" />
                  素材预览
                  {params.generationMode === 'img2img' && (
                    <Badge variant="secondary" className="ml-2">
                      <ImageIcon className="h-3 w-3 mr-1" />
                      以图生图
                    </Badge>
                  )}
                </h2>
                
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={handleGenerate}
                    disabled={isGenerating || (params.generationMode === 'img2img' && !params.referenceImage)}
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

              {/* 参数信息显示 */}
              {(params.generationMode === 'img2img' || params.referenceImage) && (
                <div className="mb-4 p-3 bg-dark-lighter rounded-lg">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge variant="outline">
                      模式: {params.generationMode === 'img2img' ? '以图生图' : '文本生成'}
                    </Badge>
                    {params.img2imgStrength && (
                      <Badge variant="outline">
                        强度: {Math.round(params.img2imgStrength * 100)}%
                      </Badge>
                    )}
                    {params.controlNetType && (
                      <Badge variant="outline">
                        ControlNet: {params.controlNetType}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* 预览标签页 */}
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="preview">预览</TabsTrigger>
                  {params.referenceImage && (
                    <TabsTrigger value="compare">对比</TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="preview" className="mt-4">
                  <div className="relative w-full aspect-square bg-dark-light rounded-lg flex items-center justify-center overflow-hidden border border-dark-lighter">
                    {!currentImage && !isGenerating && !params.referenceImage && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                        <Sparkles className="h-12 w-12 md:h-16 md:w-16 text-light-dark mb-4 animate-pulse" />
                        <p className="text-light-dark text-center text-sm md:text-base">
                          {params.generationMode === 'img2img' ? '上传参考图像后点击生成' : '选择素材类型和参数，然后点击生成'}
                        </p>
                      </div>
                    )}
                    
                    {!currentImage && !isGenerating && params.referenceImage && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                        <ImageIcon className="h-12 w-12 md:h-16 md:w-16 text-primary mb-4" />
                        <p className="text-light-dark text-center text-sm md:text-base mb-4">
                          参考图像已准备就绪
                        </p>
                        <img 
                          src={params.referenceImage} 
                          alt="参考图像" 
                          className="max-w-full max-h-32 object-cover rounded-lg border border-primary/30"
                        />
                      </div>
                    )}
                    
                    {isGenerating && (
                      <div className="absolute inset-0 bg-dark bg-opacity-70 flex items-center justify-center">
                        <div className="flex flex-col items-center p-4">
                          <div className="loading-spinner mb-3"></div>
                          <p className="text-light-dark text-sm md:text-base">
                            正在{params.generationMode === 'img2img' ? '基于参考图' : ''}生成你的素材...
                          </p>
                          <p className="text-light-dark text-xs mt-2">这可能需要几秒钟时间</p>
                        </div>
                      </div>
                    )}
                    
                    {currentImage && !isGenerating && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5">
                        <img 
                          src={currentImage} 
                          alt="生成的素材" 
                          className="max-w-full max-h-full object-contain generated-image cursor-pointer transition-all duration-500 shadow-lg"
                          style={{ transform: `scale(${zoomLevel})` }}
                          onClick={() => setShowPreviewModal(true)}
                          onLoad={() => console.log('图像加载完成:', currentImage)}
                          onError={(e) => {
                            console.error('图像加载失败:', currentImage)
                          }}
                        />
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="compare" className="mt-4">
                  {params.referenceImage && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 参考图像 */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-light-dark">参考图像</h4>
                        <div className="relative w-full aspect-square bg-dark-light rounded-lg overflow-hidden border border-dark-lighter">
                          <img 
                            src={params.referenceImage} 
                            alt="参考图像" 
                            className="w-full h-full object-contain"
                          />
                          <Badge className="absolute top-2 left-2" variant="secondary">
                            原图
                          </Badge>
                        </div>
                      </div>

                      {/* 生成结果 */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-light-dark">生成结果</h4>
                        <div className="relative w-full aspect-square bg-dark-light rounded-lg overflow-hidden border border-dark-lighter">
                          {currentImage ? (
                            <>
                              <img 
                                src={currentImage} 
                                alt="生成的素材" 
                                className="w-full h-full object-contain"
                              />
                              <Badge className="absolute top-2 left-2" variant="primary">
                                生成
                              </Badge>
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <p className="text-light-dark text-sm">等待生成...</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              {/* 缩放控制 */}
              {currentImage && (
                <div className="flex items-center justify-center space-x-2 mt-4">
                  <Button variant="ghost" size="sm" onClick={handleZoomOut}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-light-dark min-w-[60px] text-center">
                    {Math.round(zoomLevel * 100)}%
                  </span>
                  <Button variant="ghost" size="sm" onClick={handleZoomIn}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleResetZoom}>
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* 下载对话框 */}
        {showDownloadDialog && currentImage && (
          <DownloadDialog
            imageUrl={currentImage}
            isOpen={showDownloadDialog}
            onClose={() => setShowDownloadDialog(false)}
            params={params}
          />
        )}
      </>
    )
  }
)