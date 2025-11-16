'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { useToast } from '@/components/ui/use-toast'
import { Download, Image as ImageIcon, FileImage, File } from 'lucide-react'

interface DownloadDialogProps {
  isOpen: boolean
  onClose: () => void
  imageUrl: string | null
  assetName?: string
}

const formatOptions = [
  { 
    value: 'png', 
    label: 'PNG', 
    description: '透明背景',
    icon: ImageIcon,
    extension: 'png'
  },
  { 
    value: 'jpg', 
    label: 'JPG', 
    description: '高质量压缩',
    icon: FileImage,
    extension: 'jpg'
  },
  { 
    value: 'webp', 
    label: 'WebP', 
    description: '现代网络格式',
    icon: ImageIcon,
    extension: 'webp'
  },
]

const qualitySettings = {
  png: { 
    label: 'PNG质量', 
    min: 50, 
    max: 100, 
    step: 10, 
    default: 90, 
    description: 'PNG压缩级别（值越高，文件越大）' 
  },
  jpg: { 
    label: 'JPG质量', 
    min: 10, 
    max: 100, 
    step: 10, 
    default: 90, 
    description: 'JPG压缩质量（值越高，质量越好）' 
  },
  webp: { 
    label: 'WebP质量', 
    min: 10, 
    max: 100, 
    step: 10, 
    default: 90, 
    description: 'WebP压缩质量（值越高，质量越好）' 
  }
}

export function DownloadDialog({ isOpen, onClose, imageUrl, assetName = 'game-asset' }: DownloadDialogProps) {
  const [format, setFormat] = useState('png')
  const [quality, setQuality] = useState(90)
  const [isDownloading, setIsDownloading] = useState(false)
  const { toast } = useToast()

  // 格式改变时更新默认质量
  const handleFormatChange = (newFormat: string) => {
    setFormat(newFormat)
    setQuality(qualitySettings[newFormat as keyof typeof qualitySettings]?.default || 90)
  }

  // 获取当前格式的设置
  const currentFormatSettings = qualitySettings[format as keyof typeof qualitySettings]

  // 下载图像
  const handleDownload = async () => {
    if (!imageUrl) return

    setIsDownloading(true)
    
    try {
      // 检查图像URL类型
      console.log('开始下载图像:', imageUrl)
      
      // 如果是blob URL，直接下载
      if (imageUrl.startsWith('blob:')) {
        // 尝试直接下载blob URL
        try {
          const response = await fetch(imageUrl)
          const blob = await response.blob()
          
          // 创建下载链接
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `${assetName}.${format}`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          
          // 清理URL对象
          setTimeout(() => URL.revokeObjectURL(url), 100)
          
          setIsDownloading(false)
          onClose()
          
          toast({
            title: "下载成功",
            description: `${format.toUpperCase()}格式素材已下载`,
          })
          return
        } catch (blobError) {
          console.warn('直接下载blob失败，尝试canvas方式:', blobError)
          // 如果直接下载失败，继续使用canvas方式
        }
      }
      
      // 使用canvas处理图像（适用于外部URL或blob URL处理失败的情况）
      const img = new Image()
      
      // 根据URL类型设置crossOrigin
      if (imageUrl.startsWith('blob:') || imageUrl.startsWith('data:')) {
        // blob URL和data URL不需要设置crossOrigin
        img.crossOrigin = 'anonymous'
      } else if (imageUrl.startsWith('http')) {
        // 外部URL设置crossOrigin
        img.crossOrigin = 'anonymous'
      }
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          
          if (!ctx) {
            throw new Error('无法创建canvas上下文')
          }
          
          // 设置canvas尺寸
          canvas.width = img.naturalWidth
          canvas.height = img.naturalHeight
          
          // 根据格式进行不同处理
          if (format === 'png' || format === 'webp') {
            // PNG和WebP保留透明度
            ctx.drawImage(img, 0, 0)
          } else {
            // JPG不保留透明度，使用白色背景
            ctx.fillStyle = '#FFFFFF'
            ctx.fillRect(0, 0, canvas.width, canvas.height)
            ctx.drawImage(img, 0, 0)
          }
          
          // 根据格式转换为对应的MIME类型
          const mimeType = format === 'jpg' ? 'image/jpeg' : `image/${format}`
          
          // 转换为blob并下载
          canvas.toBlob((blob) => {
            if (!blob) {
              throw new Error('无法生成图像文件')
            }
            
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `${assetName}.${format}`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            
            // 清理URL对象
            setTimeout(() => URL.revokeObjectURL(url), 100)
            
            setIsDownloading(false)
            onClose()
            
            toast({
              title: "下载成功",
              description: `${format.toUpperCase()}格式素材已下载`,
            })
          }, mimeType, quality / 100)
        } catch (canvasError) {
          console.error('Canvas处理失败:', canvasError)
          throw canvasError
        }
      }
      
      img.onerror = (error) => {
        console.error('图像加载失败:', error)
        setIsDownloading(false)
        toast({
          title: "下载失败",
          description: "无法加载图像，可能是跨域问题或图像格式不支持",
          variant: "destructive",
        })
      }
      
      img.src = imageUrl
    } catch (error) {
      console.error('下载过程出错:', error)
      setIsDownloading(false)
      toast({
        title: "下载失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-dark border-dark-lighter text-light max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            下载素材
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 格式选择 */}
          <div className="space-y-3">
            <Label className="text-base font-medium">选择格式</Label>
            <RadioGroup 
              value={format} 
              onValueChange={handleFormatChange}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {formatOptions.map((option) => {
                const Icon = option.icon
                return (
                  <Card 
                    key={option.value}
                    className={`p-4 border cursor-pointer transition-all ${
                      format === option.value 
                        ? 'border-primary bg-primary/10' 
                        : 'border-dark-lighter hover:bg-dark-lighter'
                    }`}
                    onClick={() => handleFormatChange(option.value)}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <Icon className={`h-8 w-8 ${
                        format === option.value ? 'text-primary' : 'text-light-dark'
                      }`} />
                      <span className="font-medium">{option.label}</span>
                      <span className="text-xs text-light-dark text-center">{option.description}</span>
                    </div>
                  </Card>
                )
              })}
            </RadioGroup>
          </div>
          
          {/* 质量调整 */}
          {currentFormatSettings && (
            <div className="space-y-3">
              <Label className="text-base font-medium">{currentFormatSettings.label}</Label>
              <Slider
                value={[quality]}
                onValueChange={(value) => setQuality(value[0])}
                min={currentFormatSettings.min}
                max={currentFormatSettings.max}
                step={currentFormatSettings.step}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-light-dark">
                <span>低质量</span>
                <span>{quality}%</span>
                <span>高质量</span>
              </div>
              <p className="text-xs text-light-dark">
                {currentFormatSettings.description}
              </p>
            </div>
          )}
          
          {/* 下载按钮 */}
          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose} 
              className="flex-1"
            >
              取消
            </Button>
            <Button 
              onClick={handleDownload} 
              disabled={isDownloading || !imageUrl}
              className="flex-1 bg-gradient-primary hover:opacity-90"
            >
              {isDownloading ? (
                <>处理中...</>
              ) : (
                <>
                  <File className="h-4 w-4" />
                  下载
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}