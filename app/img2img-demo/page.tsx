'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Upload, Image, Sparkles, Settings, Download, Heart } from 'lucide-react'
import { toast } from 'sonner'

export default function Img2ImgDemo() {
  const [mode, setMode] = useState<'text2img' | 'img2img'>('img2img')
  const [referenceImage, setReferenceImage] = useState<string>('')
  const [prompt, setPrompt] = useState('')
  const [strength, setStrength] = useState(0.7)
  const [controlNetType, setControlNetType] = useState('canny')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<string>('')
  const [uploadedImage, setUploadedImage] = useState<string>('')

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setUploadedImage(result)
        setReferenceImage(result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleGenerate = async () => {
    if (mode === 'img2img' && !referenceImage) {
      toast.error('请上传参考图像')
      return
    }

    if (!prompt.trim()) {
      toast.error('请输入生成提示词')
      return
    }

    setIsGenerating(true)
    setGeneratedImage('')

    try {
      const response = await fetch('/api/img2img', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          referenceImage,
          img2imgStrength: strength,
          controlNetType,
          generationMode: mode,
          assetType: 'character',
          style: 'fantasy',
          aspectRatio: '1:1',
          resolution: '768x768',
          autoTranslate: true,
          quality: 'high'
        })
      })

      const data = await response.json()

      if (data.success) {
        setGeneratedImage(data.imageUrl)
        toast.success('图像生成成功！')
      } else {
        toast.error(data.error || '生成失败')
      }
    } catch (error) {
      console.error('生成错误:', error)
      toast.error('生成过程中出现错误')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a')
      link.href = generatedImage
      link.download = `generated-${Date.now()}.png`
      link.click()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            以图生图功能演示
          </h1>
          <p className="text-gray-600 text-lg">
            上传参考图像，通过AI生成全新的游戏素材
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：参数设置 */}
          <div className="space-y-6">
            {/* 生成模式选择 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  生成模式
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={mode} onValueChange={(value) => setMode(value as 'text2img' | 'img2img')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text2img">文生图</TabsTrigger>
                    <TabsTrigger value="img2img">以图生图</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text2img" className="mt-4">
                    <p className="text-sm text-gray-600">
                      基于文本描述生成全新图像
                    </p>
                  </TabsContent>
                  <TabsContent value="img2img" className="mt-4">
                    <p className="text-sm text-gray-600">
                      基于参考图像和文本描述生成新图像
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* 图像上传 */}
            {mode === 'img2img' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    参考图像
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <Image className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm text-gray-600">点击上传参考图像</p>
                        <p className="text-xs text-gray-400 mt-1">支持 JPG, PNG 格式</p>
                      </label>
                    </div>
                    
                    {uploadedImage && (
                      <div className="relative">
                        <img
                          src={uploadedImage}
                          alt="参考图像"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <Badge className="absolute top-2 left-2">参考图像</Badge>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 参数设置 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  生成参数
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">提示词</label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="描述你想要生成的图像..."
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24"
                  />
                </div>

                {mode === 'img2img' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        变换强度: {strength.toFixed(2)}
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.1"
                        value={strength}
                        onChange={(e) => setStrength(parseFloat(e.target.value))}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        数值越大，与原图差异越大
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">ControlNet类型</label>
                      <select
                        value={controlNetType}
                        onChange={(e) => setControlNetType(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      >
                        <option value="canny">Canny边缘检测</option>
                        <option value="depth">深度图</option>
                        <option value="pose">姿态控制</option>
                        <option value="scribble">素描控制</option>
                      </select>
                    </div>
                  </>
                )}

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || (mode === 'img2img' && !referenceImage)}
                  className="w-full"
                >
                  {isGenerating ? '生成中...' : '开始生成'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：预览区域 */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="w-5 h-5" />
                  生成结果
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {generatedImage ? (
                    <div className="relative">
                      <img
                        src={generatedImage}
                        alt="生成结果"
                        className="w-full h-auto rounded-lg shadow-lg"
                      />
                      <div className="absolute top-2 right-2 flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={handleDownload}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          下载
                        </Button>
                        <Button size="sm" variant="secondary">
                          <Heart className="w-4 h-4 mr-1" />
                          收藏
                        </Button>
                      </div>
                      <Badge className="absolute top-2 left-2">生成结果</Badge>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                      <Image className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-gray-500">
                        {isGenerating ? '正在生成图像...' : '生成结果将显示在这里'}
                      </p>
                    </div>
                  )}

                  {mode === 'img2img' && uploadedImage && generatedImage && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium mb-2">参考图像</p>
                        <img
                          src={uploadedImage}
                          alt="参考图像"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">生成结果</p>
                        <img
                          src={generatedImage}
                          alt="生成结果"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 功能说明 */}
            <Card>
              <CardHeader>
                <CardTitle>功能说明</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">1</Badge>
                    <p>上传参考图像或选择文生图模式</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">2</Badge>
                    <p>输入详细的生成提示词</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">3</Badge>
                    <p>调整变换强度和ControlNet类型</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="outline">4</Badge>
                    <p>点击生成并下载结果</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}