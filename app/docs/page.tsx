'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Book, Lightbulb, Palette, Download, Code, Settings } from 'lucide-react'

export default function DocsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-4">
          游戏素材生成器文档
        </h1>
        <p className="text-lg text-light-dark max-w-3xl mx-auto">
          学习如何使用游戏素材生成器创建高质量的游戏素材，掌握提示词技巧和参数设置
        </p>
      </motion.div>

      {/* 功能概述卡片 */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              素材类型
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-light-dark">
              支持角色、道具、环境、UI等各类游戏素材生成
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              参数调整
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-light-dark">
              详细控制风格、细节、光照、分辨率等参数
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-primary" />
              多格式下载
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-light-dark">
              支持 PNG、JPG、WebP 等多种格式下载
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 常见问题 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary" />
            使用指南
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>如何编写有效的提示词？</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <p><strong>五要素框架：</strong></p>
                  <ul className="space-y-1 text-sm">
                    <li>• <strong>主题与角色</strong>：具体描述对象的外观特征</li>
                    <li>• <strong>动作与动态</strong>：描述运动状态或互动关系</li>
                    <li>• <strong>环境与设定</strong>：确定地点、时间和氛围</li>
                    <li>• <strong>视觉风格</strong>：指定美术风格和色彩</li>
                    <li>• <strong>技术规格</strong>：设置分辨率、格式等参数</li>
                  </ul>
                  
                  <p><strong>示例：</strong></p>
                  <code className="text-xs bg-dark p-2 rounded block">
                    穿着闪亮盔甲的英勇骑士，手持发光剑，站在中世纪城堡前，史诗奇幻风格，细节丰富，电影级光照
                  </code>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>如何选择合适的美术风格？</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <p><strong>常用风格选择：</strong></p>
                  <ul className="space-y-2 text-sm">
                    <li><strong>写实风格</strong>：适合3A游戏，注重细节和真实感</li>
                    <li><strong>像素艺术</strong>：适合复古游戏，使用16位或32位像素</li>
                    <li><strong>卡通风格</strong>：适合休闲游戏，色彩明亮线条简洁</li>
                    <li><strong>奇幻风格</strong>：适合RPG游戏，魔法元素丰富</li>
                    <li><strong>科幻风格</strong>：适合未来题材，科技感强</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger>如何优化图像质量？</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <p><strong>参数设置建议：</strong></p>
                  <ul className="space-y-2 text-sm">
                    <li><strong>细节级别</strong>：8-10级可获得最佳效果</li>
                    <li><strong>分辨率</strong>：根据用途选择768x768或1024x1024</li>
                    <li><strong>光照设置</strong>：根据场景氛围选择合适的光照</li>
                    <li><strong>色彩调色板</strong>：匹配游戏整体风格</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger>如何使用历史记录和收藏功能？</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <p><strong>历史记录：</strong></p>
                  <ul className="space-y-1 text-sm">
                    <li>• 自动保存最近生成的素材</li>
                    <li>• 可查看生成参数和提示词</li>
                    <li>• 支持重新生成相同参数</li>
                  </ul>
                  
                  <p><strong>收藏功能：</strong></p>
                  <ul className="space-y-1 text-sm">
                    <li>• 将喜欢的素材添加到收藏夹</li>
                    <li>• 按类别组织收藏素材</li>
                    <li>• 支持批量下载收藏内容</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger>如何解决常见问题？</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  <p><strong>图像生成失败：</strong></p>
                  <ul className="space-y-1 text-sm">
                    <li>• 检查网络连接</li>
                    <li>• 简化提示词内容</li>
                    <li>• 降低分辨率设置</li>
                    <li>• 等待5秒后重试</li>
                  </ul>
                  
                  <p><strong>图像质量不理想：</strong></p>
                  <ul className="space-y-1 text-sm">
                    <li>• 增加细节级别</li>
                    <li>• 使用更具体的描述</li>
                    <li>• 调整光照和色彩设置</li>
                    <li>• 尝试不同的美术风格</li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>

      {/* 提示词示例 */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            提示词示例
          </CardTitle>
          <CardDescription>
            参考这些示例编写高质量的提示词
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold">角色类素材</h4>
              <div className="text-sm space-y-2">
                <p><strong>奇幻骑士：</strong></p>
                <code className="text-xs bg-dark p-2 rounded block">
                  穿着闪亮盔甲的英勇骑士，手持发光剑，站在中世纪城堡前，史诗奇幻风格
                </code>
                
                <p><strong>精灵法师：</strong></p>
                <code className="text-xs bg-dark p-2 rounded block">
                  精灵法师手持魔法杖，施展咒语，周围环绕着元素能量，魔法森林环境
                </code>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">环境类素材</h4>
              <div className="text-sm space-y-2">
                <p><strong>魔法森林：</strong></p>
                <code className="text-xs bg-dark p-2 rounded block">
                  魔法森林，古老扭曲树木，发光蘑菇，小径通向远处城堡，晨雾缭绕
                </code>
                
                <p><strong>未来城市：</strong></p>
                <code className="text-xs bg-dark p-2 rounded block">
                  未来城市，摩天大楼，飞行车辆在轨道间移动，全息广告牌，夜晚霓虹灯
                </code>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 技术信息 */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            技术信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">系统要求</h4>
              <ul className="text-sm text-light-dark space-y-1">
                <li>• 现代浏览器（Chrome 90+、Firefox 88+、Safari 14+）</li>
                <li>• 稳定的网络连接</li>
                <li>• 支持 WebGL 的显卡</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">支持格式</h4>
              <ul className="text-sm text-light-dark space-y-1">
                <li>• 生成格式：PNG、JPG、WebP</li>
                <li>• 最大分辨率：2048x2048</li>
                <li>• 支持透明背景（PNG、WebP）</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">API 集成</h4>
              <p className="text-sm text-light-dark">
                基于 Pollinations.ai 免费 API，无需 API 密钥即可使用。
                详细 API 文档请访问 <a href="/api-guide" className="text-primary hover:underline">API 指南页面</a>。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}