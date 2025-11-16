'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { 
  Gamepad2, 
  Zap, 
  Copy, 
  RefreshCw, 
  CheckCircle
} from 'lucide-react'
import { 
  GamePromptOptimizer, 
  type GameOptimizationResult
} from '@/lib/game-prompt-optimizer'
import { type AssetGenerationParams } from '@/types'

interface GameOptimizerProps {
  originalPrompt: string
  params: AssetGenerationParams
  onOptimizedPrompt: (prompt: string, negativePrompt: string) => void
}

export function GameOptimizer({ 
  originalPrompt, 
  params, 
  onOptimizedPrompt 
}: GameOptimizerProps) {
  const [optimizationResult, setOptimizationResult] = useState<GameOptimizationResult | null>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const { toast } = useToast()

  // 执行游戏优化
  const handleGameOptimize = async () => {
    if (!originalPrompt.trim()) {
      console.warn('原始提示词为空，无法优化')
      return
    }

    setIsOptimizing(true)

    try {
      console.log('开始游戏优化:', originalPrompt)
      
      const result = await GamePromptOptimizer.quickOptimize(originalPrompt, {
        assetType: params.assetType,
        style: params.style
      })
      
      console.log('游戏优化结果:', result)
      
      setOptimizationResult(result)
      onOptimizedPrompt(result.optimizedPrompt, result.negativePrompt)

      // 显示成功提示
      toast({
        title: "游戏优化完成",
        description: `添加了 ${result.addedGameElements.length} 个游戏元素`,
      })

    } catch (err) {
      console.error('游戏优化失败:', err)
      
      toast({
        title: "优化失败",
        description: "请稍后重试",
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

  return (
    <Card className="bg-glass border-dark-lighter p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold flex items-center">
          <Gamepad2 className="mr-2 text-primary" />
          游戏提示词优化器
        </h3>
        <Badge variant="outline" className="text-xs">
          专注游戏素材
        </Badge>
      </div>

      {/* 原始提示词 */}
      <div className="mb-4">
        <h4 className="text-sm font-medium mb-2">原始提示词</h4>
        <Textarea 
          value={originalPrompt}
          readOnly
          className="bg-dark-lighter text-light h-20 text-sm"
          placeholder="输入你的创意..."
        />
      </div>

      {/* 优化按钮 */}
      <div className="mb-4">
        <Button 
          onClick={handleGameOptimize} 
          disabled={isOptimizing || !originalPrompt.trim()}
          className="w-full"
        >
          {isOptimizing ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              优化中...
            </>
          ) : (
            <>
              <Zap className="mr-2 h-4 w-4" />
              游戏优化
            </>
          )}
        </Button>
      </div>

      {/* 优化结果 */}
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
              className="bg-dark-lighter text-light h-24 text-sm"
            />
          </div>

          {/* 添加的游戏元素 */}
          {optimizationResult.addedGameElements.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">添加的游戏元素</h4>
              <div className="flex flex-wrap gap-2">
                {optimizationResult.addedGameElements.map((element, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    {element}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 处理时间 */}
          <div className="text-xs text-light-muted">
            处理时间: {optimizationResult.processingTime}ms
          </div>
        </div>
      )}
    </Card>
  )
}