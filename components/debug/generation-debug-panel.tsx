'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AssetGenerationParams } from '@/types'
import { 
  Terminal, 
  Eye, 
  EyeOff, 
  Copy, 
  Download,
  RefreshCw,
  Settings,
  Bug,
  Play,
  Square
} from 'lucide-react'

interface DebugLog {
  timestamp: number
  type: 'info' | 'success' | 'warning' | 'error'
  message: string
  data?: any
}

interface GenerationDebugPanelProps {
  params: AssetGenerationParams
  isGenerating: boolean
  onGenerate?: () => void
  onStop?: () => void
}

export function GenerationDebugPanel({ 
  params, 
  isGenerating, 
  onGenerate, 
  onStop 
}: GenerationDebugPanelProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [logs, setLogs] = useState<DebugLog[]>([])
  const [activeTab, setActiveTab] = useState<'logs' | 'params' | 'api'>('logs')

  // 添加日志
  const addLog = (type: DebugLog['type'], message: string, data?: any) => {
    const newLog: DebugLog = {
      timestamp: Date.now(),
      type,
      message,
      data
    }
    setLogs(prev => [...prev, newLog])
  }

  // 清空日志
  const clearLogs = () => {
    setLogs([])
  }

  // 复制日志
  const copyLogs = () => {
    const logText = logs.map(log => {
      const time = new Date(log.timestamp).toLocaleTimeString()
      const prefix = `[${time}] [${log.type.toUpperCase()}]`
      return `${prefix} ${log.message}${log.data ? '\n' + JSON.stringify(log.data, null, 2) : ''}`
    }).join('\n\n')
    
    navigator.clipboard.writeText(logText).then(() => {
      addLog('success', '日志已复制到剪贴板')
    })
  }

  // 下载日志
  const downloadLogs = () => {
    const logText = logs.map(log => {
      const time = new Date(log.timestamp).toLocaleTimeString()
      const prefix = `[${time}] [${log.type.toUpperCase()}]`
      return `${prefix} ${log.message}${log.data ? '\n' + JSON.stringify(log.data, null, 2) : ''}`
    }).join('\n\n')
    
    const blob = new Blob([logText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `generation-debug-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    addLog('success', '日志已下载')
  }

  // 监听生成状态变化
  useEffect(() => {
    if (isGenerating) {
      addLog('info', '开始生成流程', { params })
      
      // 模拟生成流程日志
      const timer1 = setTimeout(() => {
        addLog('info', '正在构建完整提示词...')
      }, 500)
      
      const timer2 = setTimeout(() => {
        addLog('info', '选择最佳生成模型...')
      }, 1000)
      
      const timer3 = setTimeout(() => {
        addLog('info', '调用Pollinations API...')
      }, 1500)
      
      const timer4 = setTimeout(() => {
        addLog('info', '等待图像生成响应...')
      }, 2000)
      
      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
        clearTimeout(timer3)
        clearTimeout(timer4)
      }
    }
  }, [isGenerating])

  // 监听参数变化
  useEffect(() => {
    addLog('info', '参数已更新', { params })
  }, [params])

  // 获取日志类型对应的样式
  const getLogTypeStyle = (type: DebugLog['type']) => {
    switch (type) {
      case 'success':
        return 'text-green-400 bg-green-400/10 border-green-400/30'
      case 'warning':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
      case 'error':
        return 'text-red-400 bg-red-400/10 border-red-400/30'
      default:
        return 'text-blue-400 bg-blue-400/10 border-blue-400/30'
    }
  }

  // 获取日志类型图标
  const getLogTypeIcon = (type: DebugLog['type']) => {
    switch (type) {
      case 'success':
        return '✓'
      case 'warning':
        return '⚠'
      case 'error':
        return '✗'
      default:
        return 'ℹ'
    }
  }

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsVisible(true)}
          size="sm"
          variant="outline"
          className="bg-dark-lighter border-dark-lighter text-light-dark hover:bg-dark"
        >
          <Bug className="h-4 w-4 mr-2" />
          调试面板
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-h-[80vh]">
      <Card className="bg-dark border-dark-lighter shadow-2xl">
        {/* 头部 */}
        <div className="flex items-center justify-between p-3 border-b border-dark-lighter">
          <div className="flex items-center space-x-2">
            <Terminal className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">生成调试面板</span>
            {isGenerating && (
              <Badge variant="secondary" className="animate-pulse">
                生成中
              </Badge>
            )}
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsVisible(false)}
              className="h-6 w-6 p-0"
            >
              <EyeOff className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* 标签页 */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-8">
            <TabsTrigger value="logs" className="text-xs">日志</TabsTrigger>
            <TabsTrigger value="params" className="text-xs">参数</TabsTrigger>
            <TabsTrigger value="api" className="text-xs">API</TabsTrigger>
          </TabsList>

          <TabsContent value="logs" className="mt-0">
            <div className="p-3 space-y-2">
              {/* 日志操作按钮 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1">
                  <Button size="sm" variant="ghost" onClick={clearLogs} className="h-6 px-2 text-xs">
                    清空
                  </Button>
                  <Button size="sm" variant="ghost" onClick={copyLogs} className="h-6 px-2 text-xs">
                    <Copy className="h-3 w-3 mr-1" />
                    复制
                  </Button>
                  <Button size="sm" variant="ghost" onClick={downloadLogs} className="h-6 px-2 text-xs">
                    <Download className="h-3 w-3 mr-1" />
                    下载
                  </Button>
                </div>
                
                <div className="flex items-center space-x-1">
                  {onGenerate && (
                    <Button
                      size="sm"
                      onClick={onGenerate}
                      disabled={isGenerating}
                      className="h-6 px-2 text-xs"
                    >
                      <Play className="h-3 w-3 mr-1" />
                      生成
                    </Button>
                  )}
                  {onStop && isGenerating && (
                    <Button
                      size="sm"
                      onClick={onStop}
                      variant="destructive"
                      className="h-6 px-2 text-xs"
                    >
                      <Square className="h-3 w-3 mr-1" />
                      停止
                    </Button>
                  )}
                </div>
              </div>

              {/* 日志列表 */}
              <ScrollArea className="h-64 w-full rounded-md border border-dark-lighter p-2">
                <div className="space-y-2">
                  {logs.length === 0 ? (
                    <div className="text-center text-light-dark text-sm py-4">
                      暂无日志记录
                    </div>
                  ) : (
                    logs.map((log, index) => (
                      <div
                        key={index}
                        className={`p-2 rounded text-xs border ${getLogTypeStyle(log.type)}`}
                      >
                        <div className="flex items-start space-x-2">
                          <span className="flex-shrink-0">{getLogTypeIcon(log.type)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{log.message}</span>
                              <span className="text-xs opacity-50">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            {log.data && (
                              <pre className="mt-1 text-xs opacity-80 whitespace-pre-wrap break-all">
                                {JSON.stringify(log.data, null, 2)}
                              </pre>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="params" className="mt-0">
            <div className="p-3">
              <ScrollArea className="h-80 w-full rounded-md border border-dark-lighter p-3">
                <div className="space-y-3">
                  <div>
                    <h4 className="text-xs font-medium text-light-dark mb-2">生成参数</h4>
                    <pre className="text-xs bg-dark-lighter p-2 rounded overflow-x-auto">
                      {JSON.stringify(params, null, 2)}
                    </pre>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-medium text-light-dark mb-2">参数分析</h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>素材类型:</span>
                        <Badge variant="outline">{params.assetType}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>风格:</span>
                        <Badge variant="outline">{params.style}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>分辨率:</span>
                        <Badge variant="outline">{params.resolution}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>种子:</span>
                        <Badge variant="outline">{params.seed || '随机'}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="api" className="mt-0">
            <div className="p-3">
              <ScrollArea className="h-80 w-full rounded-md border border-dark-lighter p-3">
                <div className="space-y-3">
                  <div>
                    <h4 className="text-xs font-medium text-light-dark mb-2">API 调用信息</h4>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="font-medium">服务:</span>
                        <Badge variant="outline" className="ml-2">Pollinations.ai</Badge>
                      </div>
                      <div>
                        <span className="font-medium">端点:</span>
                        <code className="ml-2 text-xs bg-dark-lighter px-1 rounded">
                          /api/generate/pollinations
                        </code>
                      </div>
                      <div>
                        <span className="font-medium">方法:</span>
                        <Badge variant="outline" className="ml-2">POST</Badge>
                      </div>
                      <div>
                        <span className="font-medium">超时:</span>
                        <Badge variant="outline" className="ml-2">60秒</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-medium text-light-dark mb-2">请求流程</h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>1. 构建完整提示词</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>2. 选择生成模型</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>3. 调用后端API</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>4. 代理到Pollinations</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <span>5. 返回图像数据</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span>6. 创建Blob URL</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}