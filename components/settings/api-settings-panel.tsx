'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { apiServiceManager, ApiServiceType, TranslateServiceType } from '@/lib/api-service-manager'

interface ApiSettingsPanelProps {
  onClose?: () => void
}

export function ApiSettingsPanel({ onClose }: ApiSettingsPanelProps) {
  const [config, setConfig] = useState(apiServiceManager.getConfig())
  const [availableServices, setAvailableServices] = useState({
    image: apiServiceManager.getAvailableImageServices(),
    translate: apiServiceManager.getAvailableTranslateServices()
  })
  const [checking, setChecking] = useState<string | null>(null)

  // 检查服务可用性
  const checkAvailability = async (service: ApiServiceType | TranslateServiceType) => {
    setChecking(service)
    try {
      // 通过服务端API检查连通性，避免CORS问题
      const response = await fetch(`/api/check-service?service=${service}`)
      const result = await response.json()
      const isAvailable = result.available || false
      
      // 更新可用性状态
      setAvailableServices(prev => ({
        image: prev.image.map(s => 
          s.value === service ? { ...s, available: isAvailable } : s
        ),
        translate: prev.translate.map(s => 
          s.value === service ? { ...s, available: isAvailable } : s
        )
      }))
    } catch (error) {
      console.error('检查服务连通性失败:', error)
      // 网络错误时标记为不可用
      setAvailableServices(prev => ({
        image: prev.image.map(s => 
          s.value === service ? { ...s, available: false } : s
        ),
        translate: prev.translate.map(s => 
          s.value === service ? { ...s, available: false } : s
        )
      }))
    } finally {
      setChecking(null)
    }
  }

  // 切换图片生成服务
  const handleImageServiceChange = (value: string) => {
    const service = value as ApiServiceType
    apiServiceManager.setImageService(service)
    setConfig(apiServiceManager.getConfig())
  }

  // 切换翻译服务
  const handleTranslateServiceChange = (value: string) => {
    const service = value as TranslateServiceType
    apiServiceManager.setTranslateService(service)
    setConfig(apiServiceManager.getConfig())
  }

  // 获取服务状态徽章
  const getStatusBadge = (available: boolean, service: ApiServiceType | TranslateServiceType) => {
    const isChecking = checking === service
    
    if (isChecking) {
      return <Badge variant="outline">检查中...</Badge>
    }
    
    if (available) {
      return <Badge variant="default" className="bg-green-500">可用</Badge>
    } else {
      return <Badge variant="destructive">不可用</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>API服务设置</CardTitle>
          <CardDescription>
            选择适合您网络环境的AI服务提供商
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 图片生成服务选择 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">图片生成服务</Label>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => checkAvailability(config.imageService)}
                disabled={checking === config.imageService}
              >
                检查连通性
              </Button>
            </div>
            
            <RadioGroup 
              value={config.imageService} 
              onValueChange={handleImageServiceChange}
            >
              {availableServices.image.map((service) => (
                <div key={service.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={service.value} id={`image-${service.value}`} />
                  <Label htmlFor={`image-${service.value}`} className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{service.label}</div>
                        <div className="text-sm text-muted-foreground">
                          {service.description}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(service.available, service.value)}
                        {!service.available && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => checkAvailability(service.value)}
                            disabled={checking === service.value}
                          >
                            重新检查
                          </Button>
                        )}
                      </div>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* 翻译服务选择 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">翻译服务</Label>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => checkAvailability(config.translateService)}
                disabled={checking === config.translateService}
              >
                检查连通性
              </Button>
            </div>
            
            <RadioGroup 
              value={config.translateService} 
              onValueChange={handleTranslateServiceChange}
            >
              {availableServices.translate.map((service) => (
                <div key={service.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={service.value} id={`translate-${service.value}`} />
                  <Label htmlFor={`translate-${service.value}`} className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{service.label}</div>
                        <div className="text-sm text-muted-foreground">
                          {service.description}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(service.available, service.value)}
                        {!service.available && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => checkAvailability(service.value)}
                            disabled={checking === service.value}
                          >
                            重新检查
                          </Button>
                        )}
                      </div>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* 配置说明 */}
          <Alert>
            <AlertDescription>
              <div className="space-y-2">
                <p><strong>豆包生图4.0:</strong> 火山引擎世界最强图像生成模型，需要API密钥</p>
                <p><strong>通义万相:</strong> 阿里云AI图片生成，需要配置API密钥</p>
                <p><strong>Pollinations:</strong> 国外免费服务，需要VPN访问</p>
                <p><strong>本地翻译:</strong> 无需网络，支持常用词汇翻译</p>
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}