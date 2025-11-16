'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch' // 新增Switch组件导入
import { AssetGenerationParams } from '@/types'
import { Lightbulb, Trash2, Wand2, Sparkles, TrendingUp } from 'lucide-react'
import { GameOptimizer } from './game-optimizer'

interface ParameterPanelProps {
  params: AssetGenerationParams
  onUpdateParams: (params: Partial<AssetGenerationParams>) => void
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

const colorOptions = [
  { value: 'vibrant', label: '鲜艳' },
  { value: 'muted', label: '柔和' },
  { value: 'dark', label: '暗黑' },
  { value: 'bright', label: '明亮' },
  { value: 'monochromatic', label: '单色' },
]

const lightingOptions = [
  { value: 'soft', label: '柔和' },
  { value: 'hard', label: '强烈' },
  { value: 'dramatic', label: '戏剧化' },
  { value: 'neutral', label: '中性' },
  { value: 'ethereal', label: '空灵' },
]

const aspectRatioOptions = [
  { value: '1:1', label: '正方形 (1:1)' },
  { value: '4:3', label: '标准 (4:3)' },
  { value: '16:9', label: '宽屏 (16:9)' },
  { value: '3:4', label: '竖屏 (3:4)' },
  { value: '9:16', label: '垂直 (9:16)' },
]

const aiSuggestions = [
  '穿蓝色长袍、持发光法杖的奇幻巫师',
  '带激光眼的科幻机器人角色',
  '有魔法生物的魔法森林',
  '像素风格的复古游戏角色',
  '金属质感的科幻能量剑',
  '卡通风格的可爱动物角色',
]

const getDetailLevelText = (value: number) => {
  if (value <= 3) return '低'
  if (value <= 6) return '中'
  return '高'
}

export function ParameterPanel({ params, onUpdateParams, onGenerate, isMobile = false }: ParameterPanelProps) {
  const [suggestionsExpanded, setSuggestionsExpanded] = useState(false)
  const [isExpanded, setIsExpanded] = useState(!isMobile)
  const [showOptimizer, setShowOptimizer] = useState(false)
  // 移除本地autoTranslate状态，使用props中的值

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

  // 优化提示词（模拟）
  const handleEnhancePrompt = () => {
    if (params.prompt.trim()) {
      // 在实际应用中，这里会调用API优化提示词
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
      {isMobile && (
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">参数调整</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? '收起' : '展开'}
          </Button>
        </div>
      )}
      {/* 自定义提示词 */}
      {(!isMobile || isExpanded) && (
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
              checked={params.autoTranslate ?? true} // 使用props中的值，默认为true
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
      )}
      
      {/* 参数调整 */}
      {(!isMobile || isExpanded) && (
        <Card className="bg-glass border-dark-lighter p-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <span className="mr-2 text-primary">⚙️</span>
            参数
          </h2>
          
          <div className="space-y-4">
            {/* 风格选择 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="style" className="text-sm font-medium">风格</Label>
                <span className="parameter-value text-xs text-primary">{params.style}</span>
              </div>
              <Select 
                value={params.style} 
                onValueChange={(value) => onUpdateParams({ style: value as 'fantasy' | 'sci-fi' | 'cartoon' | 'pixel' | 'realistic' })}
              >
                <SelectTrigger id="style" className="w-full bg-dark-lighter text-light border-dark-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {styleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* 细节程度 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="detail" className="text-sm font-medium">细节程度</Label>
                <span className="parameter-value text-xs text-primary">
                  {getDetailLevelText(params.detailLevel)}
                </span>
              </div>
              <Slider
                id="detail"
                min={1}
                max={10}
                step={1}
                value={[params.detailLevel]}
                onValueChange={(value) => onUpdateParams({ detailLevel: value[0] })}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-light-dark mt-1">
                <span>低</span>
                <span>高</span>
              </div>
            </div>
            
            {/* 色彩方案 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="color" className="text-sm font-medium">调色板</Label>
                <span className="parameter-value text-xs text-primary">{params.colorPalette}</span>
              </div>
              <Select 
                value={params.colorPalette} 
                onValueChange={(value) => onUpdateParams({ colorPalette: value })}
              >
                <SelectTrigger id="color" className="w-full bg-dark-lighter text-light border-dark-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* 光照 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="lighting" className="text-sm font-medium">光照</Label>
                <span className="parameter-value text-xs text-primary">{params.lighting}</span>
              </div>
              <Select 
                value={params.lighting} 
                onValueChange={(value) => onUpdateParams({ lighting: value })}
              >
                <SelectTrigger id="lighting" className="w-full bg-dark-lighter text-light border-dark-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {lightingOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* 宽高比 */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="aspect" className="text-sm font-medium">宽高比</Label>
                <span className="parameter-value text-xs text-primary">{params.aspectRatio}</span>
              </div>
              <Select 
                value={params.aspectRatio} 
                onValueChange={(value) => onUpdateParams({ aspectRatio: value })}
              >
                <SelectTrigger id="aspect" className="w-full bg-dark-lighter text-light border-dark-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {aspectRatioOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      )}
      
      {/* AI推荐 */}
      {(!isMobile || isExpanded) && (
        <Card className="bg-glass border-dark-lighter p-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Lightbulb className="mr-2 text-yellow-500" />
            AI推荐
          </h2>
          
          <div className="space-y-3">
            {aiSuggestions.slice(0, suggestionsExpanded ? aiSuggestions.length : 3).map((suggestion, index) => (
              <div
                key={index}
                className="ai-suggestion p-3 rounded-lg cursor-pointer hover:translate-x-1 transition-transform"
                onClick={() => handleUseSuggestion(suggestion)}
              >
                <p className="text-sm">{suggestion}</p>
              </div>
            ))}
            
            {aiSuggestions.length > 3 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSuggestionsExpanded(!suggestionsExpanded)}
                className="w-full text-primary"
              >
                {suggestionsExpanded ? '收起' : `查看更多 ${aiSuggestions.length - 3} 个建议`}
              </Button>
            )}
          </div>
        </Card>
      )}
      
      {/* 生成按钮 */}
      <Card className="bg-glass border-dark-lighter p-4 sticky bottom-0">
        <Button 
          onClick={onGenerate} 
          className="w-full bg-gradient-primary hover:opacity-90 text-white font-semibold py-3 px-4 shadow-glow"
        >
          <span className="mr-2">✨</span>
          <span className="text-sm md:text-base">生成素材</span>
        </Button>
      </Card>
    </div>
  )
}