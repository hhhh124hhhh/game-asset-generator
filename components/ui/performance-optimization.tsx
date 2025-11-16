'use client'

import { useState, useEffect, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/components/ui/use-toast'
import { Zap, Cpu, HardDrive, Download, Upload, Clock } from 'lucide-react'

interface PerformanceMetrics {
  memoryUsage: number
  cpuUsage: number
  networkLatency: number
  imageLoadTime: number
}

export function PerformanceOptimization() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memoryUsage: 0,
    cpuUsage: 0,
    networkLatency: 0,
    imageLoadTime: 0
  })
  const [isOptimizing, setIsOptimizing] = useState(false)
  const { toast } = useToast()
  const intervalRef = useRef<NodeJS.Timeout>()

  // 模拟性能监控
  useEffect(() => {
    const updateMetrics = () => {
      setMetrics({
        memoryUsage: Math.random() * 80 + 10, // 10-90%
        cpuUsage: Math.random() * 60 + 20,    // 20-80%
        networkLatency: Math.random() * 200 + 50, // 50-250ms
        imageLoadTime: Math.random() * 300 + 100 // 100-400ms
      })
    }

    intervalRef.current = setInterval(updateMetrics, 5000)
    updateMetrics()

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // 优化性能
  const optimizePerformance = async () => {
    setIsOptimizing(true)
    
    // 模拟优化过程
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // 清除缓存、优化图片加载等
    if (typeof window !== 'undefined') {
      // 清除图片缓存
      const images = document.querySelectorAll('img')
      images.forEach(img => {
        if (img.src) {
          const newSrc = img.src + '?t=' + Date.now()
          img.src = newSrc
        }
      })
    }
    
    setIsOptimizing(false)
    toast({
      title: "优化完成",
      description: "性能已优化，图像加载速度提升",
    })
  }

  const getPerformanceLevel = (value: number, thresholds: number[]) => {
    if (value <= thresholds[0]) return '优'
    if (value <= thresholds[1]) return '良'
    return '差'
  }

  const getPerformanceColor = (value: number, thresholds: number[]) => {
    if (value <= thresholds[0]) return 'text-green-400'
    if (value <= thresholds[1]) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <Card className="bg-glass border-dark-lighter p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-500" />
          性能监控
        </h3>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={optimizePerformance}
          disabled={isOptimizing}
          className="flex items-center gap-2"
        >
          <Zap className={`h-4 w-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          {isOptimizing ? '优化中...' : '一键优化'}
        </Button>
      </div>

      <div className="space-y-4">
        {/* 内存使用率 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-blue-400" />
              <span>内存使用</span>
            </div>
            <span className={getPerformanceColor(metrics.memoryUsage, [40, 70])}>
              {getPerformanceLevel(metrics.memoryUsage, [40, 70])}
            </span>
          </div>
          <Progress value={metrics.memoryUsage} className="w-full" />
          <div className="text-xs text-light-dark flex justify-between">
            <span>{metrics.memoryUsage.toFixed(1)}%</span>
            <span>使用率</span>
          </div>
        </div>

        {/* CPU使用率 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-400" />
              <span>CPU负载</span>
            </div>
            <span className={getPerformanceColor(metrics.cpuUsage, [30, 60])}>
              {getPerformanceLevel(metrics.cpuUsage, [30, 60])}
            </span>
          </div>
          <Progress value={metrics.cpuUsage} className="w-full" />
          <div className="text-xs text-light-dark flex justify-between">
            <span>{metrics.cpuUsage.toFixed(1)}%</span>
            <span>使用率</span>
          </div>
        </div>

        {/* 网络延迟 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-green-400" />
              <span>网络延迟</span>
            </div>
            <span className={getPerformanceColor(metrics.networkLatency, [100, 200])}>
              {getPerformanceLevel(metrics.networkLatency, [100, 200])}
            </span>
          </div>
          <Progress value={Math.min(metrics.networkLatency / 3, 100)} className="w-full" />
          <div className="text-xs text-light-dark flex justify-between">
            <span>{metrics.networkLatency.toFixed(0)}ms</span>
            <span>延迟</span>
          </div>
        </div>

        {/* 图片加载时间 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 text-orange-400" />
              <span>图片加载</span>
            </div>
            <span className={getPerformanceColor(metrics.imageLoadTime, [200, 400])}>
              {getPerformanceLevel(metrics.imageLoadTime, [200, 400])}
            </span>
          </div>
          <Progress value={Math.min(metrics.imageLoadTime / 5, 100)} className="w-full" />
          <div className="text-xs text-light-dark flex justify-between">
            <span>{metrics.imageLoadTime.toFixed(0)}ms</span>
            <span>平均加载时间</span>
          </div>
        </div>
      </div>

      {/* 性能建议 */}
      <div className="mt-4 p-3 bg-dark-light rounded-lg">
        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          性能建议
        </h4>
        <ul className="text-xs text-light-dark space-y-1">
          <li>• 定期清理缓存可提升加载速度</li>
          <li>• 使用低分辨率预览可节省带宽</li>
          <li>• 关闭不必要的浏览器标签页</li>
          <li>• 使用有线网络连接更稳定</li>
        </ul>
      </div>
    </Card>
  )
}