'use client'

import { useState, useRef, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { AssetGenerationParams } from '@/types'
import { Lightbulb, Trash2, Wand2, Sparkles, Upload, Image as ImageIcon, RefreshCw, Settings, TrendingUp } from 'lucide-react'
import { GameOptimizer } from './game-optimizer'

interface EnhancedParameterPanelProps {
  params: AssetGenerationParams & {
    referenceImage?: string
    img2imgStrength?: number
    controlNetType?: string
    generationMode?: 'text2img' | 'img2img'
  }
  onUpdateParams: (params: Partial<AssetGenerationParams & {
    referenceImage?: string
    img2imgStrength?: number
    controlNetType?: string
    generationMode?: 'text2img' | 'img2img'
  }>) => void
  onGenerate?: () => void
  isMobile?: boolean
}

const styleOptions = [
  { value: 'fantasy', label: '奇幻' },
  { value: 'sci-fi', label: '科幻' },
  { value: 'cartoon', label: '卡通' },
  { value: 'pixel', label: '像素艺术' },
  { value: 'realistic', label: '写实' },
]

const modelOptions = [
  { value: 'auto', label: '智能选择', description: '根据素材类型自动选择最佳模型' },
  { value: 'flux', label: 'Flux', description: '通用模型，平衡质量与速度' },
  { value: 'sdxl', label: 'SDXL', description: '适合角色生成，细节丰富' },
  { value: 'dall-e-3', label: 'DALL-E 3', description: '高质量生成，适合写实风格' },
  { value: 'gptimage', label: 'GPT-Image', description: '适合道具和UI元素' },
  { value: 'stable-diffusion-xl-1024-v1-0', label: 'SDXL v1.0', description: 'SDXL稳定版本' },
]

const controlNetOptions = [
  { value: 'canny', label: 'Canny边缘' },
  { value: 'depth', label: '深度图' },
  { value: 'pose', label: '姿态' },
  { value: 'scribble', label: '涂鸦' },
  { value: 'seg', label: '语义分割' },
  { value: 'openpose', label: 'OpenPose' },
]

const aiSuggestions = [
  'Fantasy wizard in blue robes holding a glowing magic staff',
  'Sci-fi robot character with laser eyes and metallic armor',
  'Magical forest with enchanted creatures and mystical atmosphere',
  'Pixel art retro game character with 8-bit style design',
  'Sci-fi energy sword with metallic texture and glowing blade',
  'Cute cartoon style animal character with big expressive eyes',
]

export function EnhancedParameterPanel({ 
  params, 
  onUpdateParams, 
  onGenerate, 
  isMobile = false
}: EnhancedParameterPanelProps) {
  const [suggestionsExpanded, setSuggestionsExpanded] = useState(false)
  const [isExpanded, setIsExpanded] = useState(!isMobile)
  const [showOptimizer, setShowOptimizer] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 生成模式切换
  const handleModeChange = (mode: 'text2img' | 'img2img') => {
    onUpdateParams({ generationMode: mode })
    if (mode === 'text2img') {
      // 切换到文本模式时清除参考图
      onUpdateParams({ referenceImage: undefined })
    }
  }

  // 处理文件上传
  const handleFileUpload = useCallback((file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        onUpdateParams({ referenceImage: result })
      }
      reader.readAsDataURL(file)
    }
  }, [onUpdateParams])

  // 拖拽处理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }, [handleFileUpload])

  // 清除参考图
  const clearReferenceImage = () => {
    onUpdateParams({ referenceImage: undefined })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // 处理提示词更改
  const handlePromptChange = (value: string) => {
    onUpdateParams({ prompt: value })
  }

  // 清空提示词
  const handleClearPrompt = () => {
    onUpdateParams({ prompt: '' })
  }

  // 使用AI建议
  const handleUseSuggestion = (suggestion: string) => {
    onUpdateParams({ prompt: suggestion })
  }

  // 优化提示词
  const handleEnhancePrompt = () => {
    if (params.prompt.trim()) {
      const enhanced = `高质量, 细节丰富, ${params.prompt}, 8K分辨率, 专业游戏素材`
      onUpdateParams({ prompt: enhanced })
    }
  }

  // 处理优化后的提示词
  const handleOptimizedPrompt = (optimizedPrompt: string, negativePrompt: string) => {
    onUpdateParams({ prompt: optimizedPrompt, negativePrompt })
    // 保持优化器打开，让用户可以查看详细结果和选择不同级别
  }

  return (
    <div className={`space-y-6 ${isMobile ? 'bg-glass rounded-lg shadow-lg p-4' : ''}`}>
      {/* 控制按钮区域 */}
      <div className="flex justify-between items-center">
        {isMobile && (
          <h2 className="text-xl font-semibold">参数调整</h2>
        )}
        <div className="flex gap-2">
          {isMobile && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? '收起' : '展开'}
            </Button>
          )}
        </div>
      </div>

      {(!isMobile || isExpanded) && (
        <Tabs value={params.generationMode || 'text2img'} onValueChange={handleModeChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="text2img" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              文本生成图像
            </TabsTrigger>
            <TabsTrigger value="img2img" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              图像生成图像
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text2img" className="space-y-6">
            {/* 文本生成图像内容 */}
            <Card className="bg-glass border-dark-lighter p-4">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <span className="mr-2 text-primary">✏️</span>
                自定义提示词
              </h2>
              
              <Textarea 
                placeholder="详细描述你的游戏素材..." 
                value={params.prompt}
                onChange={(e) => handlePromptChange(e.target.value)}
                className="bg-dark-lighter text-light rounded-lg h-24 md:h-32 resize-none focus:outline-none focus:ring-2 focus:ring-primary transition-all mb-3 text-sm md:text-base"
              />
              
              <div className="flex justify-between mb-3">
                <Button variant="ghost" size="sm" onClick={handleClearPrompt}>
                  <Trash2 className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">清空</span>
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowOptimizer(!showOptimizer)}
                  className={showOptimizer ? "bg-primary/20 text-primary" : ""}
                >
                  <TrendingUp className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">渐进优化</span>
                </Button>
                
                <Button variant="ghost" size="sm" onClick={handleEnhancePrompt}>
                  <Wand2 className="h-4 w-4 md:mr-1" />
                  <span className="hidden md:inline">快速优化</span>
                </Button>
              </div>
              
              {/* 翻译开关 */}
              <div className="flex items-center justify-between p-3 bg-dark-lighter rounded-lg mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">🌐 自动翻译</span>
                  <span className="text-xs text-light-dark">中文提示词自动翻译成英文</span>
                </div>
                <Switch
                  checked={params.autoTranslate ?? true}
                  onCheckedChange={(checked) => onUpdateParams({ autoTranslate: checked })}
                  className="data-[state=checked]:bg-primary"
                />
              </div>
              
              {/* 游戏优化器 */}
              {showOptimizer && (
                <div className="mt-4">
                  <GameOptimizer 
                    originalPrompt={params.prompt}
                    params={params}
                    onOptimizedPrompt={handleOptimizedPrompt}
                  />
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="img2img" className="space-y-6">
            {/* 图像生成图像内容 */}
            <Card className="bg-glass border-dark-lighter p-4">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <span className="mr-2 text-primary">🖼️</span>
                参考图像
              </h2>
              
              {/* 图像上传区域 */}
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  isDragging 
                    ? 'border-primary bg-primary/10' 
                    : 'border-dark-lighter hover:border-primary/50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {params.referenceImage ? (
                  <div className="space-y-4">
                    <div className="relative inline-block">
                      <img 
                        src={params.referenceImage} 
                        alt="参考图像" 
                        className="max-w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={clearReferenceImage}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-light-dark">拖拽新图像替换或点击下方按钮重新选择</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="h-12 w-12 mx-auto text-light-dark" />
                    <div>
                      <p className="text-light-dark mb-2">拖拽图像到此处或点击上传</p>
                      <p className="text-xs text-light-dark">支持 JPG, PNG, GIF 格式</p>
                    </div>
                  </div>
                )}
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                />
                
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  选择图像
                </Button>
              </div>

              {/* 以图生图参数 */}
              <div className="mt-6 space-y-4">
                <div>
                  <Label className="text-sm font-medium">变换强度</Label>
                  <div className="flex items-center space-x-3 mt-2">
                    <Slider
                      value={[params.img2imgStrength || 0.7]}
                      onValueChange={([value]) => onUpdateParams({ img2imgStrength: value })}
                      max={1}
                      min={0}
                      step={0.1}
                      className="flex-1"
                    />
                    <span className="text-sm text-primary w-12">
                      {Math.round((params.img2imgStrength || 0.7) * 100)}%
                    </span>
                  </div>
                  <p className="text-xs text-light-dark mt-1">
                    数值越高，生成结果与原图差异越大
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium">ControlNet类型</Label>
                  <Select 
                    value={params.controlNetType || 'canny'} 
                    onValueChange={(value) => onUpdateParams({ controlNetType: value })}
                  >
                    <SelectTrigger className="w-full bg-dark-lighter text-light border-dark-light mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {controlNetOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-light-dark mt-1">
                    控制图像的结构和构图特征
                  </p>
                </div>
              </div>

              {/* 提示词输入 */}
              <div className="mt-6">
                <Label className="text-sm font-medium">修改提示词（可选）</Label>
                <Textarea 
                  placeholder="描述你希望对参考图像进行的修改..." 
                  value={params.prompt}
                  onChange={(e) => handlePromptChange(e.target.value)}
                  className="bg-dark-lighter text-light rounded-lg h-20 resize-none focus:outline-none focus:ring-2 focus:ring-primary transition-all mt-2 text-sm"
                />
              </div>
            </Card>
          </TabsContent>

          {/* 通用参数设置 */}
          <Card className="bg-glass border-dark-lighter p-4">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <span className="mr-2 text-primary">⚙️</span>
              通用参数
            </h2>
            
            <div className="space-y-4">
              {/* 模型选择 */}
              <div>
                <Label className="text-sm font-medium">AI模型</Label>
                <Select 
                  value={params.model || 'auto'} 
                  onValueChange={(value) => onUpdateParams({ model: value as any })}
                >
                  <SelectTrigger className="w-full bg-dark-lighter text-light border-dark-light mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {modelOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex flex-col">
                          <span>{option.label}</span>
                          <span className="text-xs text-light-dark">{option.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-light-dark mt-1">
                  选择不同的AI模型以获得最佳生成效果
                </p>
              </div>
              
              {/* 风格选择 */}
              <div>
                <Label className="text-sm font-medium">风格</Label>
                <Select 
                  value={params.style} 
                  onValueChange={(value) => onUpdateParams({ style: value as any })}
                >
                  <SelectTrigger className="w-full bg-dark-lighter text-light border-dark-light mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {styleOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 其他通用参数... */}
              <div>
                <Label className="text-sm font-medium">宽高比</Label>
                <Select 
                  value={params.aspectRatio} 
                  onValueChange={(value) => onUpdateParams({ aspectRatio: value as any })}
                >
                  <SelectTrigger className="w-full bg-dark-lighter text-light border-dark-light mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:1">正方形 (1:1)</SelectItem>
                    <SelectItem value="4:3">标准 (4:3)</SelectItem>
                    <SelectItem value="16:9">宽屏 (16:9)</SelectItem>
                    <SelectItem value="3:4">竖屏 (3:4)</SelectItem>
                    <SelectItem value="9:16">垂直 (9:16)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* AI建议 */}
          <Card className="bg-glass border-dark-lighter p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Lightbulb className="h-4 w-4 mr-2 text-primary" />
                AI建议
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSuggestionsExpanded(!suggestionsExpanded)}
              >
                {suggestionsExpanded ? '收起' : '展开'}
              </Button>
            </div>
            
            {suggestionsExpanded && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {aiSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-left justify-start h-auto p-2 text-xs"
                    onClick={() => handleUseSuggestion(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            )}
          </Card>
        </Tabs>
      )}

      {/* 生成按钮 */}
      {(!isMobile || isExpanded) && onGenerate && (
        <Button 
          onClick={onGenerate}
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3"
          size="lg"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          {params.generationMode === 'img2img' ? '基于参考图生成' : '生成游戏素材'}
        </Button>
      )}
    </div>
  )
}