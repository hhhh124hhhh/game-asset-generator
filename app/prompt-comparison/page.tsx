'use client'

import { useState } from 'react'
import { PromptComparison } from '@/components/generator/prompt-comparison'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { generateGameAsset } from '@/lib/api'

interface GenerationResult {
  url: string
  prompt: string
  isOptimized: boolean
  timestamp: string
}

export default function PromptComparisonPage() {
  const [generationResults, setGenerationResults] = useState<GenerationResult[]>([])
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateWithPrompt = async (prompt: string, isOptimized: boolean) => {
    setIsGenerating(true)
    try {
      const params = {
        assetType: 'character' as const,
        style: 'fantasy' as const,
        detailLevel: 7,
        colorPalette: 'vibrant' as const,
        lighting: 'dynamic' as const,
        aspectRatio: '1:1',
        resolution: '768x768',
        prompt: prompt,
        autoTranslate: true,
        negativePrompt: 'low quality, blurry, distorted'
      }

      const result = await generateGameAsset(params)
      
      if (result) {
        const newResult: GenerationResult = {
          url: result,
          prompt: prompt,
          isOptimized: isOptimized,
          timestamp: new Date().toISOString()
        }
        
        setGenerationResults(prev => [...prev, newResult])
      }
    } catch (error) {
      console.error('生成失败:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const clearResults = () => {
    setGenerationResults([])
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">提示词优化对比工具</h1>
        <p className="text-muted-foreground">
          对比优化前后的提示词效果，验证优化算法的有效性
        </p>
      </div>

      <PromptComparison
        onGenerateWithOriginal={(prompt) => handleGenerateWithPrompt(prompt, false)}
        onGenerateWithOptimized={(prompt) => handleGenerateWithPrompt(prompt, true)}
      />

      {generationResults.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>生成结果对比</CardTitle>
              <Button variant="outline" onClick={clearResults}>
                清空结果
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generationResults.map((result, index) => (
                <div key={index} className="space-y-3">
                  <div className="relative">
                    <img
                      src={result.url}
                      alt={`生成结果 ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Badge 
                      className={`absolute top-2 right-2 ${
                        result.isOptimized ? 'bg-blue-500' : 'bg-gray-500'
                      }`}
                    >
                      {result.isOptimized ? '优化后' : '原始'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="text-sm">
                      <span className="font-medium">提示词:</span>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-3">
                        {result.prompt}
                      </p>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      {new Date(result.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {generationResults.length >= 2 && (
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                <h4 className="font-medium mb-2">对比分析</h4>
                <div className="text-sm space-y-1">
                  <p>• 请仔细观察优化前后的图像质量和相关性差异</p>
                  <p>• 注意优化后的提示词是否更好地表达了原始意图</p>
                  <p>• 检查是否存在过度优化导致偏离原始需求的情况</p>
                  <p>• 评估负面提示词对图像质量的改善效果</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isGenerating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardContent className="pt-6">
              <div className="text-center space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p>正在生成图像...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}