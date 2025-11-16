'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Activity, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap,
  Server,
  Globe,
  Image,
  Settings,
  RefreshCw
} from 'lucide-react'

interface ApiStep {
  id: string
  name: string
  status: 'pending' | 'running' | 'success' | 'error'
  startTime?: number
  endTime?: number
  duration?: number
  details?: any
  error?: string
}

interface ApiMonitorPanelProps {
  isVisible: boolean
  onClose: () => void
}

export function ApiMonitorPanel({ isVisible, onClose }: ApiMonitorPanelProps) {
  const [steps, setSteps] = useState<ApiStep[]>([
    {
      id: '1',
      name: '构建完整提示词',
      status: 'pending'
    },
    {
      id: '2', 
      name: '选择最佳生成模型',
      status: 'pending'
    },
    {
      id: '3',
      name: '调用后端API',
      status: 'pending'
    },
    {
      id: '4',
      name: '代理到Pollinations',
      status: 'pending'
    },
    {
      id: '5',
      name: '等待图像生成响应',
      status: 'pending'
    },
    {
      id: '6',
      name: '处理图像数据',
      status: 'pending'
    },
    {
      id: '7',
      name: '创建Blob URL',
      status: 'pending'
    }
  ])

  const [currentApiCall, setCurrentApiCall] = useState<any>(null)
  const [apiResponse, setApiResponse] = useState<any>(null)

  // 更新步骤状态
  const updateStepStatus = (stepId: string, status: ApiStep['status'], details?: any, error?: string) => {
    setSteps(prev => prev.map(step => {
      if (step.id === stepId) {
        const now = Date.now()
        const updatedStep = {
          ...step,
          status,
          details,
          error
        }
        
        if (status === 'running' && !step.startTime) {
          updatedStep.startTime = now
        } else if ((status === 'success' || status === 'error') && step.startTime) {
          updatedStep.endTime = now
          updatedStep.duration = now - step.startTime
        }
        
        return updatedStep
      }
      return step
    }))
  }

  // 模拟API调用流程
  const simulateApiCall = async () => {
    // 重置所有步骤
    setSteps(prev => prev.map(step => ({
      ...step,
      status: 'pending' as const,
      startTime: undefined,
      endTime: undefined,
      duration: undefined,
      details: undefined,
      error: undefined
    })))

    // 模拟完整的API调用流程
    const apiCallData = {
      endpoint: '/api/generate/pollinations',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: {
        prompt: '高质量奇幻风格的角色，游戏素材，细节丰富',
        width: 768,
        height: 768,
        model: 'flux',
        seed: '1734398123456',
        quality: 'high',
        enhance: true,
        style: 'fantasy',
        negative_prompt: 'abstract, blurry, low quality, distorted, surreal, unrealistic, painting, cartoon',
        cfg_scale: 7.5,
        steps: 30,
        transparent: false
      }
    }

    setCurrentApiCall(apiCallData)

    // 步骤1: 构建完整提示词
    updateStepStatus('1', 'running')
    await new Promise(resolve => setTimeout(resolve, 800))
    updateStepStatus('1', 'success', {
      originalPrompt: '角色',
      optimizedPrompt: '高质量奇幻风格的角色，游戏素材，细节丰富',
      enhancements: ['添加风格描述', '增加质量要求', '补充使用场景']
    })

    // 步骤2: 选择最佳生成模型
    updateStepStatus('2', 'running')
    await new Promise(resolve => setTimeout(resolve, 600))
    updateStepStatus('2', 'success', {
      selectedModel: 'flux',
      alternatives: ['sdxl', 'dall-e-3', 'gptimage'],
      selectionReason: '适合角色生成，平衡质量与速度'
    })

    // 步骤3: 调用后端API
    updateStepStatus('3', 'running')
    await new Promise(resolve => setTimeout(resolve, 500))
    updateStepStatus('3', 'success', {
      url: 'http://localhost:3000/api/generate/pollinations',
      requestSize: '2.3KB',
      timestamp: new Date().toISOString()
    })

    // 步骤4: 代理到Pollinations
    updateStepStatus('4', 'running')
    await new Promise(resolve => setTimeout(resolve, 1200))
    updateStepStatus('4', 'success', {
      targetUrl: 'https://pollinations.ai/p/%E9%AB%98%E8%B4%A8%E9%87%8F%E5%A5%87%E5%B9%BB%E9%A3%8E%E6%A0%BC%E7%9A%84%E8%A7%92%E8%89%B2%EF%BC%8C%E6%B8%B8%E6%88%8F%E7%B4%A0%E6%9D%90%EF%BC%8C%E7%BB%86%E8%8A%82%E4%B8%B0%E5%AF%8C?width=768&height=768&model=flux&seed=1734398123456&quality=high&enhance=true&style=fantasy&negative_prompt=abstract%2C+blurry%2C+low+quality%2C+distorted%2C+surreal%2C+unrealistic%2C+painting%2C+cartoon&cfg_scale=7.5&steps=30',
      proxyMethod: 'POST',
      timeout: '60s'
    })

    // 步骤5: 等待图像生成响应
    updateStepStatus('5', 'running')
    await new Promise(resolve => setTimeout(resolve, 3000))
    updateStepStatus('5', 'success', {
      responseTime: '2.8s',
      imageSize: '1.2MB',
      contentType: 'image/png'
    })

    // 步骤6: 处理图像数据
    updateStepStatus('6', 'running')
    await new Promise(resolve => setTimeout(resolve, 400))
    updateStepStatus('6', 'success', {
      blobSize: '1,234,567 bytes',
      mimeType: 'image/png',
      dimensions: '768x768'
    })

    // 步骤7: 创建Blob URL
    updateStepStatus('7', 'running')
    await new Promise(resolve => setTimeout(resolve, 200))
    const blobUrl = 'blob:http://localhost:3000/' + Math.random().toString(36).substr(2, 9)
    updateStepStatus('7', 'success', {
      blobUrl: blobUrl,
      urlLength: 45,
      creationTime: '12ms'
    })

    // 设置API响应
    setApiResponse({
      status: 'success',
      totalTime: '6.5s',
      successSteps: 7,
      failedSteps: 0,
      imageUrl: blobUrl,
      metadata: {
        model: 'flux',
        seed: '1734398123456',
        dimensions: '768x768',
        fileSize: '1.2MB'
      }
    })
  }

  // 获取步骤状态对应的样式
  const getStepStatusStyle = (status: ApiStep['status']) => {
    switch (status) {
      case 'running':
        return 'border-blue-400 bg-blue-400/10'
      case 'success':
        return 'border-green-400 bg-green-400/10'
      case 'error':
        return 'border-red-400 bg-red-400/10'
      default:
        return 'border-gray-400 bg-gray-400/10'
    }
  }

  // 获取步骤状态图标
  const getStepStatusIcon = (status: ApiStep['status']) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-400" />
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-400" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  if (!isVisible) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="bg-dark border-dark-lighter w-full max-w-4xl max-h-[90vh] shadow-2xl">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b border-dark-lighter">
          <div className="flex items-center space-x-3">
            <Activity className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">API调用监控</h3>
            {steps.some(s => s.status === 'running') && (
              <Badge variant="secondary" className="animate-pulse">
                运行中
              </Badge>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button size="sm" onClick={simulateApiCall} disabled={steps.some(s => s.status === 'running')}>
              <RefreshCw className="h-4 w-4 mr-2" />
              模拟调用
            </Button>
            <Button size="sm" variant="outline" onClick={onClose}>
              关闭
            </Button>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 左侧：API调用步骤 */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-light-dark">调用步骤</h4>
              <ScrollArea className="h-96 w-full rounded-md border border-dark-lighter p-3">
                <div className="space-y-3">
                  {steps.map((step, index) => (
                    <div
                      key={step.id}
                      className={`p-3 rounded-lg border ${getStepStatusStyle(step.status)}`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getStepStatusIcon(step.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{step.name}</span>
                            {step.duration && (
                              <span className="text-xs text-light-dark">
                                {step.duration}ms
                              </span>
                            )}
                          </div>
                          
                          {step.details && (
                            <div className="mt-2 text-xs text-light-dark">
                              <div className="bg-dark-lighter p-2 rounded">
                                {Object.entries(step.details).map(([key, value]) => (
                                  <div key={key} className="flex justify-between py-1">
                                    <span className="text-gray-400">{key}:</span>
                                    <span className="text-gray-200 ml-2 break-all">
                                      {typeof value === 'string' && value.length > 50 
                                        ? value.substring(0, 50) + '...' 
                                        : value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {step.error && (
                            <div className="mt-2 text-xs text-red-400 bg-red-400/10 p-2 rounded">
                              {step.error}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* 右侧：API详情 */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-light-dark">API详情</h4>
              
              {/* 请求信息 */}
              {currentApiCall && (
                <div className="bg-dark-lighter rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Server className="h-4 w-4 text-blue-400" />
                    <span className="text-sm font-medium">请求信息</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-400">端点:</span>
                      <code className="text-gray-200">{currentApiCall.endpoint}</code>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">方法:</span>
                      <Badge variant="outline">{currentApiCall.method}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">请求大小:</span>
                      <span>{currentApiCall.headers ? '2.3KB' : 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 响应信息 */}
              {apiResponse && (
                <div className="bg-dark-lighter rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Globe className="h-4 w-4 text-green-400" />
                    <span className="text-sm font-medium">响应信息</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-400">状态:</span>
                      <Badge variant={apiResponse.status === 'success' ? 'default' : 'destructive'}>
                        {apiResponse.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">总耗时:</span>
                      <span>{apiResponse.totalTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">成功步骤:</span>
                      <span>{apiResponse.successSteps}/{steps.length}</span>
                    </div>
                    {apiResponse.imageUrl && (
                      <div className="mt-2">
                        <span className="text-gray-400">图像URL:</span>
                        <code className="block mt-1 p-1 bg-dark rounded text-xs break-all">
                          {apiResponse.imageUrl}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 性能指标 */}
              <div className="bg-dark-lighter rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Zap className="h-4 w-4 text-yellow-400" />
                  <span className="text-sm font-medium">性能指标</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">平均步骤时间:</span>
                    <span>
                      {steps.filter(s => s.duration).length > 0 
                        ? Math.round(steps.filter(s => s.duration).reduce((acc, s) => acc + (s.duration || 0), 0) / steps.filter(s => s.duration).length)
                        : 0}ms
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">最慢步骤:</span>
                    <span>
                      {steps.length > 0 
                        ? steps.reduce((slowest, step) => 
                            (step.duration || 0) > (slowest.duration || 0) ? step : slowest
                          ).name
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">成功率:</span>
                    <span>
                      {steps.length > 0 
                        ? Math.round((steps.filter(s => s.status === 'success').length / steps.length) * 100)
                        : 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}