'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { optimizePrompt } from '@/lib/intelligent-prompt-optimizer'
import { AssetGenerationParams } from '@/types'

interface PromptComparisonProps {
  onGenerateWithOriginal?: (prompt: string) => void
  onGenerateWithOptimized?: (prompt: string) => void
}

export function PromptComparison({ onGenerateWithOriginal, onGenerateWithOptimized }: PromptComparisonProps) {
  const [originalPrompt, setOriginalPrompt] = useState('')
  const [optimizationResult, setOptimizationResult] = useState<any>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)

  const handleOptimize = async () => {
    if (!originalPrompt.trim()) return

    setIsOptimizing(true)
    try {
      const params: AssetGenerationParams = {
        prompt: originalPrompt,
        assetType: 'character',
        style: 'fantasy',
        quality: 'high',
        detailLevel: 7,
        colorPalette: 'vibrant',
        lighting: 'dynamic',
        aspectRatio: '1:1',
        resolution: '768x768'
      }

      const result = optimizePrompt(originalPrompt, params)
      setOptimizationResult(result)
    } catch (error) {
      console.error('优化失败:', error)
    } finally {
      setIsOptimizing(false)
    }
  }

  const getQualityColor = (score: number) => {
    if (score >= 8) return 'bg-green-500'
    if (score >= 6) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const getComplexityColor = (complexity: number) => {
    if (complexity >= 8) return 'bg-purple-500'
    if (complexity >= 5) return 'bg-blue-500'
    return 'bg-gray-500'
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>提示词对比工具</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">原始提示词</label>
            <Textarea
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
              placeholder="输入要测试的提示词..."
              className="min-h-[100px]"
            />
          </div>
          
          <Button 
            onClick={handleOptimize} 
            disabled={!originalPrompt.trim() || isOptimizing}
            className="w-full"
          >
            {isOptimizing ? '优化中...' : '优化提示词'}
          </Button>
        </CardContent>
      </Card>

      {optimizationResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 原始提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                原始提示词
                <Badge variant="outline">原始</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm">{originalPrompt}</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>字符数:</span>
                  <span>{originalPrompt.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>单词数:</span>
                  <span>{originalPrompt.split(/\s+/).filter(w => w.length > 0).length}</span>
                </div>
              </div>

              {onGenerateWithOriginal && (
                <Button 
                  onClick={() => onGenerateWithOriginal(originalPrompt)}
                  variant="outline"
                  className="w-full"
                >
                  使用原始提示词生成
                </Button>
              )}
            </CardContent>
          </Card>

          {/* 优化后提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                优化后提示词
                <Badge className={getQualityColor(optimizationResult.qualityScore)}>
                  评分: {optimizationResult.qualityScore.toFixed(1)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm">{optimizationResult.optimizedPrompt}</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>字符数:</span>
                  <span>{optimizationResult.optimizedPrompt.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>单词数:</span>
                  <span>{optimizationResult.optimizedPrompt.split(/\s+/).filter(w => w.length > 0).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>复杂度:</span>
                  <Badge className={getComplexityColor(optimizationResult.complexity || 5)}>
                    {optimizationResult.complexity || 5}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>检测风格:</span>
                  <Badge variant="secondary">{optimizationResult.detectedStyle}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>素材类型:</span>
                  <Badge variant="secondary">{optimizationResult.assetType}</Badge>
                </div>
              </div>

              {onGenerateWithOptimized && (
                <Button 
                  onClick={() => onGenerateWithOptimized(optimizationResult.optimizedPrompt)}
                  className="w-full"
                >
                  使用优化提示词生成
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {optimizationResult && (
        <Card>
          <CardHeader>
            <CardTitle>优化详情</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 负面提示词 */}
            <div>
              <h4 className="font-medium mb-2">负面提示词</h4>
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-sm">{optimizationResult.negativePrompt}</p>
              </div>
            </div>

            <Separator />

            {/* 改进建议 */}
            {optimizationResult.suggestions && optimizationResult.suggestions.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">改进建议</h4>
                <div className="space-y-1">
                  {optimizationResult.suggestions.map((suggestion: string, index: number) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-blue-500">•</span>
                      <span className="text-sm">{suggestion}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* 缺失元素 */}
            {optimizationResult.missingElements && optimizationResult.missingElements.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">缺失元素</h4>
                <div className="flex flex-wrap gap-1">
                  {optimizationResult.missingElements.map((element: string, index: number) => (
                    <Badge key={index} variant="outline">{element}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* 应用的一致性 */}
            {optimizationResult.consistencyApplied && (
              <div>
                <h4 className="font-medium mb-2">风格一致性</h4>
                <div className="space-y-1">
                  {optimizationResult.styleProfile && (
                    <div className="text-sm">
                      <span className="font-medium">风格配置: </span>
                      {optimizationResult.styleProfile}
                    </div>
                  )}
                  {optimizationResult.characterProfile && (
                    <div className="text-sm">
                      <span className="font-medium">角色配置: </span>
                      {optimizationResult.characterProfile}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}