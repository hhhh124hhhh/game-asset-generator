'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { apiServiceManager } from '@/lib/api-service-manager'

interface NetworkTest {
  name: string
  status: 'success' | 'error' | 'timeout' | 'pending'
  message: string
  responseTime?: number
}

interface NetworkStatus {
  status: 'good' | 'limited' | 'poor'
  details: {
    tests: NetworkTest[]
    summary: {
      total: number
      success: number
      error: number
      recommendation: string[]
    }
  }
  recommendations: string[]
}

export default function NetworkDiagnosticPage() {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [lastCheckTime, setLastCheckTime] = useState<Date | null>(null)

  const checkNetwork = async () => {
    setIsChecking(true)
    try {
      const status = await apiServiceManager.checkNetworkStatus()
      setNetworkStatus(status)
      setLastCheckTime(new Date())
    } catch (error) {
      console.error('网络检查失败:', error)
      setNetworkStatus({
        status: 'poor',
        details: {
          tests: [],
          summary: {
            total: 0,
            success: 0,
            error: 0,
            recommendation: ['网络检查失败']
          }
        },
        recommendations: ['无法执行网络检查，请刷新页面重试']
      })
    } finally {
      setIsChecking(false)
    }
  }

  useEffect(() => {
    checkNetwork()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-500'
      case 'error': return 'bg-red-500'
      case 'timeout': return 'bg-yellow-500'
      case 'pending': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success': return <Badge className="bg-green-100 text-green-800">✅ 正常</Badge>
      case 'error': return <Badge className="bg-red-100 text-red-800">❌ 失败</Badge>
      case 'timeout': return <Badge className="bg-yellow-100 text-yellow-800">⏱️ 超时</Badge>
      case 'pending': return <Badge className="bg-gray-100 text-gray-800">⏳ 检查中</Badge>
      default: return <Badge className="bg-gray-100 text-gray-800">❓ 未知</Badge>
    }
  }

  const getOverallStatusBadge = (status: string) => {
    switch (status) {
      case 'good': return <Badge className="bg-green-100 text-green-800 text-lg px-3 py-1">🟢 网络良好</Badge>
      case 'limited': return <Badge className="bg-yellow-100 text-yellow-800 text-lg px-3 py-1">🟡 网络受限</Badge>
      case 'poor': return <Badge className="bg-red-100 text-red-800 text-lg px-3 py-1">🔴 网络较差</Badge>
      default: return <Badge className="bg-gray-100 text-gray-800 text-lg px-3 py-1">❓ 未知状态</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">网络诊断工具</h1>
          <p className="text-gray-600">检查您的网络连接和API服务可用性</p>
        </div>

        {/* 总体状态 */}
        {networkStatus && (
          <Card className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">网络状态概览</h2>
              {getOverallStatusBadge(networkStatus.status)}
            </div>
            
            {lastCheckTime && (
              <p className="text-sm text-gray-500 mb-4">
                最后检查时间: {lastCheckTime.toLocaleString()}
              </p>
            )}

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {networkStatus.details.summary.success}
                </div>
                <div className="text-sm text-gray-600">正常服务</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {networkStatus.details.summary.error}
                </div>
                <div className="text-sm text-gray-600">失败服务</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {networkStatus.details.summary.total}
                </div>
                <div className="text-sm text-gray-600">总服务数</div>
              </div>
            </div>

            <Button 
              onClick={checkNetwork} 
              disabled={isChecking}
              className="w-full"
            >
              {isChecking ? '🔄 检查中...' : '🔍 重新检查网络'}
            </Button>
          </Card>
        )}

        {/* 详细测试结果 */}
        {networkStatus?.details.tests && networkStatus.details.tests.length > 0 && (
          <Card className="p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">详细测试结果</h3>
            <div className="space-y-3">
              {networkStatus.details.tests.map((test, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(test.status)}`}></div>
                    <span className="font-medium">{test.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    {test.responseTime && (
                      <span className="text-sm text-gray-500">
                        {test.responseTime}ms
                      </span>
                    )}
                    {getStatusBadge(test.status)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* 建议和解决方案 */}
        {networkStatus?.recommendations && networkStatus.recommendations.length > 0 && (
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">💡 建议和解决方案</h3>
            <div className="space-y-3">
              {networkStatus.recommendations.map((recommendation, index) => (
                <Alert key={index}>
                  <AlertDescription>{recommendation}</AlertDescription>
                </Alert>
              ))}
            </div>
          </Card>
        )}

        {/* VPN配置指南 */}
        <Card className="p-6 mt-6">
          <h3 className="text-xl font-semibold mb-4">🌐 VPN配置指南</h3>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold text-gray-700">如果Pollinations API连接失败：</h4>
              <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                <li>确保VPN已连接并启用全局代理模式</li>
                <li>尝试切换到美国、日本或新加坡节点</li>
                <li>检查VPN是否支持HTTPS代理</li>
                <li>尝试重启VPN或更换VPN服务</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-700">推荐替代方案：</h4>
              <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
                <li>使用火山引擎豆包生图4.0（国内服务，稳定快速）</li>
                <li>使用通义万相（阿里云服务，质量优秀）</li>
                <li>在设置中切换API服务优先级</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}