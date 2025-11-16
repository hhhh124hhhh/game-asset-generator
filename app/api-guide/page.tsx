'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Code, FileText, Link, Zap, Shield, Clock } from 'lucide-react'

export default function ApiGuidePage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-4">
          Pollinations.ai API 指南
        </h1>
        <p className="text-lg text-light-dark max-w-3xl mx-auto">
          了解如何使用 Pollinations.ai 免费 API 生成高质量的游戏素材，无需 API 密钥即可开始使用
        </p>
      </motion.div>

      <Tabs defaultValue="quickstart" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="quickstart">快速开始</TabsTrigger>
          <TabsTrigger value="parameters">参数说明</TabsTrigger>
          <TabsTrigger value="examples">代码示例</TabsTrigger>
          <TabsTrigger value="advanced">高级功能</TabsTrigger>
        </TabsList>

        {/* 快速开始 */}
        <TabsContent value="quickstart" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                快速开始
              </CardTitle>
              <CardDescription>
                立即开始使用 Pollinations.ai API 生成图像
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-dark-lighter p-4 rounded-lg">
                <h3 className="font-semibold text-white mb-2">基础 URL 格式</h3>
                <code className="text-sm bg-dark p-2 rounded block">
                  https://pollinations.ai/p/你的图像描述
                </code>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">简单示例</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <code className="text-xs bg-dark p-2 rounded block">
                      https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai
                    </code>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">带参数示例</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <code className="text-xs bg-dark p-2 rounded block">
                      https://pollinations.ai/p/描述?width=1024&height=768&seed=12345
                    </code>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 参数说明 */}
        <TabsContent value="parameters" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                参数说明
              </CardTitle>
              <CardDescription>
                完整的 API 参数列表和说明
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-dark-lighter">
                      <th className="text-left py-2 px-3">参数</th>
                      <th className="text-left py-2 px-3">类型</th>
                      <th className="text-left py-2 px-3">说明</th>
                      <th className="text-left py-2 px-3">默认值</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-dark-lighter">
                      <td className="py-2 px-3 font-mono">model</td>
                      <td className="py-2 px-3">文本</td>
                      <td className="py-2 px-3">使用的 AI 模型</td>
                      <td className="py-2 px-3">flux</td>
                    </tr>
                    <tr className="border-b border-dark-lighter">
                      <td className="py-2 px-3 font-mono">width</td>
                      <td className="py-2 px-3">整数</td>
                      <td className="py-2 px-3">图像宽度（像素）</td>
                      <td className="py-2 px-3">1024</td>
                    </tr>
                    <tr className="border-b border-dark-lighter">
                      <td className="py-2 px-3 font-mono">height</td>
                      <td className="py-2 px-3">整数</td>
                      <td className="py-2 px-3">图像高度（像素）</td>
                      <td className="py-2 px-3">1024</td>
                    </tr>
                    <tr className="border-b border-dark-lighter">
                      <td className="py-2 px-3 font-mono">seed</td>
                      <td className="py-2 px-3">整数</td>
                      <td className="py-2 px-3">随机种子</td>
                      <td className="py-2 px-3">随机</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-mono">transparent</td>
                      <td className="py-2 px-3">布尔</td>
                      <td className="py-2 px-3">透明背景（仅 gptimage 模型）</td>
                      <td className="py-2 px-3">false</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 代码示例 */}
        <TabsContent value="examples" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  JavaScript 示例
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-dark p-3 rounded-lg overflow-x-auto">
{`// 使用 fetch API 获取图像
const prompt = "奇幻骑士手持发光剑";
const url = \`https://pollinations.ai/p/\${encodeURIComponent(prompt)}\`;

fetch(url)
  .then(response => response.blob())
  .then(blob => {
    const imageUrl = URL.createObjectURL(blob);
    const img = document.createElement('img');
    img.src = imageUrl;
    document.body.appendChild(img);
  });`}
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  Python 示例
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-dark p-3 rounded-lg overflow-x-auto">
{`import requests
import urllib.parse

prompt = "奇幻骑士手持发光剑"
url = f"https://pollinations.ai/p/{urllib.parse.quote(prompt)}"

response = requests.get(url)

with open('generated_image.jpg', 'wb') as f:
    f.write(response.content)

print("图像已保存为 generated_image.jpg")`}
                </pre>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 高级功能 */}
        <TabsContent value="advanced" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  安全与限制
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">速率限制</h4>
                  <ul className="text-sm text-light-dark space-y-1">
                    <li>• 匿名用户：每 IP 每秒 1 个请求</li>
                    <li>• 每 5 秒间隔限制</li>
                    <li>• 相同参数会返回缓存结果</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">错误代码</h4>
                  <ul className="text-sm text-light-dark space-y-1">
                    <li>• 200：成功</li>
                    <li>• 400：参数错误</li>
                    <li>• 429：请求过快</li>
                    <li>• 500：服务器错误</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  最佳实践
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-light-dark space-y-2">
                  <li>• 使用具体的描述性语言</li>
                  <li>• 包含美术风格和光照细节</li>
                  <li>• 设置适当的宽高比</li>
                  <li>• 使用 seed 参数确保可重现性</li>
                  <li>• 处理错误和超时情况</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}