'use client'

import { ExternalLink, Download, Palette, Music, Box, Image } from 'lucide-react'

interface ResourcePlatform {
  name: string
  url: string
  description: string
  category: '2d' | '3d' | 'audio' | 'ui' | 'comprehensive'
  license: string
  commercial: boolean
  icon: React.ReactNode
}

const resourcePlatforms: ResourcePlatform[] = [
  {
    name: 'Kenney.nl',
    url: 'https://kenney.nl/assets',
    description: '完整的2D/3D游戏资源包，CC0协议，可免费商用',
    category: 'comprehensive',
    license: 'CC0',
    commercial: true,
    icon: <Box className="h-4 w-4" />
  },
  {
    name: 'OpenGameArt.org',
    url: 'https://opengameart.org',
    description: '涵盖2D/3D模型、概念艺术、纹理、音乐、音效等',
    category: 'comprehensive',
    license: 'CC0/CC-BY',
    commercial: true,
    icon: <Palette className="h-4 w-4" />
  },
  {
    name: '即时设计资源社区',
    url: 'https://js.design/community?category=design',
    description: '4000+免费游戏素材，支持在线编辑',
    category: '2d',
    license: '自定义',
    commercial: true,
    icon: <Image className="h-4 w-4" />
  },
  {
    name: 'CraftPix.net',
    url: 'https://craftpix.net',
    description: '高质量2D像素素材，角色动画、场景、UI',
    category: '2d',
    license: '自定义',
    commercial: true,
    icon: <Image className="h-4 w-4" />
  },
  {
    name: 'Game-icons.net',
    url: 'https://game-icons.net',
    description: '4000+免费矢量图标，支持多色选择',
    category: 'ui',
    license: 'CC-BY',
    commercial: true,
    icon: <Box className="h-4 w-4" />
  },
  {
    name: '爱给网',
    url: 'https://www.aigei.com',
    description: '国内综合素材站，音效、配乐、3D模型、UI等',
    category: 'comprehensive',
    license: '自定义',
    commercial: false,
    icon: <Music className="h-4 w-4" />
  },
  {
    name: 'Poly Pizza',
    url: 'https://poly.pizza',
    description: '6500+免费低多边形3D模型，正在开发API',
    category: '3d',
    license: 'CC0',
    commercial: true,
    icon: <Box className="h-4 w-4" />
  }
]

const categoryColors = {
  '2d': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  '3d': 'bg-green-500/20 text-green-400 border-green-500/30',
  'audio': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'ui': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'comprehensive': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
}

const licenseBadgeColors = {
  'CC0': 'bg-green-500/20 text-green-400',
  'CC-BY': 'bg-yellow-500/20 text-yellow-400',
  '自定义': 'bg-gray-500/20 text-gray-400'
}

export function ExternalResourcesNav() {
  return (
    <div className="bg-glass border-t border-dark-lighter py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-display font-bold text-white mb-2">
            外部<span className="text-primary">游戏资源</span>平台
          </h3>
          <p className="text-light-dark">
            精选免费游戏素材资源平台，助力你的游戏开发之旅
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {resourcePlatforms.map((platform, index) => (
            <a
              key={index}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-dark-light/50 border border-dark-lighter rounded-lg p-4 hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-primary/20 rounded-lg text-primary group-hover:bg-primary/30 transition-colors">
                    {platform.icon}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold flex items-center gap-2">
                      {platform.name}
                      <ExternalLink className="h-3 w-3 text-light-dark" />
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full border ${categoryColors[platform.category]}`}>
                        {platform.category === '2d' ? '2D素材' : 
                         platform.category === '3d' ? '3D模型' :
                         platform.category === 'audio' ? '音频' :
                         platform.category === 'ui' ? 'UI图标' : '综合资源'}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${licenseBadgeColors[platform.license]}`}>
                        {platform.license}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <p className="text-sm text-light-dark mb-3 leading-relaxed">
                {platform.description}
              </p>
              
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <span className={`flex items-center gap-1 ${platform.commercial ? 'text-green-400' : 'text-yellow-400'}`}>
                    {platform.commercial ? '✓ 可商用' : '⚠ 限制商用'}
                  </span>
                  {platform.url.includes('poly.pizza') && (
                    <span className="text-blue-400">🔧 API开发中</span>
                  )}
                </div>
                <Download className="h-3 w-3 text-light-dark group-hover:text-primary transition-colors" />
              </div>
            </a>
          ))}
        </div>
        
        <div className="bg-dark-light/30 border border-dark-lighter rounded-lg p-4">
          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span>⚠️</span> 版权使用须知
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-light-dark">
            <div>
              <h5 className="text-primary font-medium mb-2">协议说明：</h5>
              <ul className="space-y-1">
                <li><span className="text-green-400">CC0:</span> 完全自由，可商用修改，无需署名</li>
                <li><span className="text-yellow-400">CC-BY:</span> 可商用修改，必须署名原作者</li>
                <li><span className="text-gray-400">自定义:</span> 需仔细查看具体条款</li>
              </ul>
            </div>
            <div>
              <h5 className="text-primary font-medium mb-2">使用建议：</h5>
              <ul className="space-y-1">
                <li>• 商用项目前务必确认具体授权协议</li>
                <li>• 建议组合使用多个平台资源</li>
                <li>• 关注Poly Pizza等平台的API进展</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}