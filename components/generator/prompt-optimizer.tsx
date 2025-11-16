'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Wand2, Copy, RefreshCw, Lightbulb, Target, Palette, Zap, Shield, Star } from 'lucide-react'    
import { optimizePromptImproved as optimizePrompt, type OptimizationResult } from '@/lib/improved-prompt-optimizer'
import { type AssetGenerationParams } from '@/types'

interface PromptOptimizerProps {
  originalPrompt: string
  params: AssetGenerationParams
  onOptimizedPrompt: (prompt: string, negativePrompt: string) => void
}

export function PromptOptimizer({ originalPrompt, params, onOptimizedPrompt }: PromptOptimizerProps) {
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTab, setSelectedTab] = useState('optimize')
  const { toast } = useToast()

  // 智能优化提示词
  const handleIntelligentOptimize = async () => {
    if (!originalPrompt.trim()) {
      console.warn('原始提示词为空，无法优化')
      return
    }

    setIsOptimizing(true)
    setError(null)

    try {
      console.log('开始优化提示词:', originalPrompt)
      console.log('优化参数:', params)
      
      const result = optimizePrompt(originalPrompt, params)
      console.log('优化结果:', result)
      
      setOptimizationResult(result)
      onOptimizedPrompt(result.optimizedPrompt, result.negativePrompt)

      // 显示成功提示
      toast({
        title: "优化完成",
        description: `质量评分: ${result.qualityScore}/100`,
      })

    } catch (err) {
      console.error('优化失败:', err)
      const errorMessage = err instanceof Error ? err.message : '优化失败'
      setError(errorMessage)
      
      toast({
        title: "优化失败",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsOptimizing(false)
    }
  }

  // 复制到剪贴板
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "复制成功",
        description: "已复制到剪贴板",
      })
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  // 获取质量分数颜色
  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    return 'text-red-500'
  }

  // 获取质量分数文本
  const getQualityText = (score: number) => {
    if (score >= 80) return '优秀'
    if (score >= 60) return '良好'
    return '需改进'
  }

  return (
    <Card className="bg-glass border-dark-lighter p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <Zap className="mr-2 text-primary" />
          智能提示词优化器
        </h3>
        {optimizationResult && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-light-muted">质量评分:</span>
            <span className={`font-bold ${getQualityColor(optimizationResult.qualityScore)}`}>
              {optimizationResult.qualityScore}/100 {getQualityText(optimizationResult.qualityScore)}
            </span>
          </div>
        )}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="optimize">智能优化</TabsTrigger>
          <TabsTrigger value="analysis">详细分析</TabsTrigger>
          <TabsTrigger value="enhancements">增强项</TabsTrigger>
          <TabsTrigger value="suggestions">改进建议</TabsTrigger>
        </TabsList>

        <TabsContent value="optimize" className="space-y-4">
          <div>
            <h4 className="text-sm font-medium mb-2">原始提示词</h4>
            <Textarea 
              value={originalPrompt}
              readOnly
              className="bg-dark-lighter text-light h-20 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleIntelligentOptimize} 
              disabled={isOptimizing || !originalPrompt.trim()}
              className="flex-1"
            >
              {isOptimizing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  优化中...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  智能优化
                </>
              )}
            </Button>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {optimizationResult && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium">优化后提示词</h4>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => copyToClipboard(optimizationResult.optimizedPrompt)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea 
                  value={optimizationResult.optimizedPrompt}
                  readOnly
                  className="bg-dark-lighter text-light h-24 text-sm border-primary/30"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium flex items-center">
                    <Shield className="h-4 w-4 mr-1 text-red-500" />
                    负面提示词
                  </h4>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => copyToClipboard(optimizationResult.negativePrompt)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <Textarea 
                  value={optimizationResult.negativePrompt}
                  readOnly
                  className="bg-dark-lighter text-light h-16 text-sm border-red-500/30"
                />
              </div>

              {optimizationResult.appliedTemplate && (
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm text-light-muted">
                    使用模板: {optimizationResult.appliedTemplate}
                  </span>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          {optimizationResult ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-dark-lighter p-4">
                  <h5 className="font-medium mb-2 text-primary">质量评分</h5>
                  <div className="text-2xl font-bold">
                    <span className={getQualityColor(optimizationResult.qualityScore)}>
                      {optimizationResult.qualityScore}
                    </span>
                    <span className="text-light-muted text-lg">/100</span>
                  </div>
                  <p className="text-sm text-light-muted mt-1">
                    {getQualityText(optimizationResult.qualityScore)}
                  </p>
                </Card>

                <Card className="bg-dark-lighter p-4">
                  <h5 className="font-medium mb-2 text-primary">优化状态</h5>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">结构优化完成</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">关键词增强完成</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">负面提示词生成完成</span>
                    </div>
                  </div>
                </Card>
              </div>

              <Card className="bg-dark-lighter p-4">
                <h5 className="font-medium mb-3">提示词分析</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>原始长度:</span>
                    <span>{originalPrompt.length} 字符</span>
                  </div>
                  <div className="flex justify-between">
                    <span>优化后长度:</span>
                    <span>{optimizationResult.optimizedPrompt.length} 字符</span>
                  </div>
                  <div className="flex justify-between">
                    <span>负面提示词:</span>
                    <span>{optimizationResult.negativePrompt.length} 字符</span>
                  </div>
                  <div className="flex justify-between">
                    <span>增强项数量:</span>
                    <span>{optimizationResult.suggestions.length} 项</span>
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <div className="text-center py-8 text-light-muted">
              <Lightbulb className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>请先进行智能优化以查看详细分析</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="enhancements" className="space-y-4">
          {optimizationResult?.suggestions.length ? (
            <div className="space-y-2">
              {optimizationResult.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-dark-lighter rounded-lg">
                  <Zap className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                  <span className="text-sm">{suggestion}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-light-muted">
              <Palette className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无增强项或请先进行优化</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="suggestions" className="space-y-4">
          {optimizationResult?.suggestions.length ? (
            <div className="space-y-2">
              {optimizationResult.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-dark-lighter rounded-lg">
                  <Lightbulb className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{suggestion}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-light-muted">
              <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无改进建议或请先进行优化</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  )
}