'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { 
  Users, 
  Package, 
  Trees, 
  Square, 
  Star, 
  User, 
  Shield 
} from 'lucide-react'

interface AssetTypeSelectorProps {
  selectedType: 'character' | 'item' | 'environment' | 'ui' | 'effect' | 'character-parts' | 'ui-badges'
  onSelectType: (type: 'character' | 'item' | 'environment' | 'ui' | 'effect' | 'character-parts' | 'ui-badges') => void
}

const assetTypes: Array<{
  id: 'character' | 'item' | 'environment' | 'ui' | 'effect' | 'character-parts' | 'ui-badges'
  label: string
  icon: any
}> = [
  { id: 'character', label: '角色', icon: Users },
  { id: 'item', label: '道具物品', icon: Package },
  { id: 'environment', label: '环境场景', icon: Trees },
  { id: 'ui', label: 'UI元素', icon: Square },
  { id: 'effect', label: '特效粒子', icon: Star },
  { id: 'character-parts', label: '角色部件', icon: User },
  { id: 'ui-badges', label: '图标徽章', icon: Shield },
]

const styles = [
  { id: 'Fantasy', label: '奇幻', color: 'bg-purple-500' },
  { id: 'Sci-Fi', label: '科幻', color: 'bg-blue-500' },
  { id: 'Cartoon', label: '卡通', color: 'bg-green-500' },
  { id: 'Pixel Art', label: '像素艺术', color: 'bg-yellow-500' },
  { id: 'Realistic', label: '写实', color: 'bg-red-500' },
  { id: 'Steampunk', label: '蒸汽朋克', color: 'bg-orange-500' },
  { id: 'Anime', label: '日式动漫', color: 'bg-pink-500' },
]

export function AssetTypeSelector({ selectedType, onSelectType }: AssetTypeSelectorProps) {
  return (
    <div className="space-y-6">
      {/* 素材类型选择 */}
      <Card className="bg-glass border-dark-lighter p-4">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <span className="mr-2 text-primary">📦</span>
          素材类型
        </h2>
        
        {/* 桌面端：列表视图 */}
        <div className="hidden md:block space-y-2">
          {assetTypes.map((type, index) => {
            const Icon = type.icon
            const isSelected = selectedType === type.id
            
            return (
              <Button
                key={type.id}
                variant={isSelected ? "default" : "ghost"}
                className={`w-full justify-between h-auto py-3 px-4 rounded-lg transition-all ${
                  isSelected 
                    ? 'bg-primary/20 border-primary text-primary' 
                    : 'hover:bg-dark-lighter border-transparent hover:border-dark-lighter text-light'
                }`}
                onClick={() => onSelectType(type.id)}
              >
                <span className="flex items-center">
                  <Icon className="h-4 w-4 mr-2" />
                  {type.label}
                </span>
                
                {isSelected && (
                  <div 
                    className="h-4 w-4 rounded-full bg-primary"
                  />
                )}
              </Button>
            )
          })}
        </div>
        
        {/* 移动端：网格视图 */}
        <div className="grid grid-cols-3 md:hidden gap-2">
          {assetTypes.map((type) => {
            const Icon = type.icon
            const isSelected = selectedType === type.id
            
            return (
              <Button
                key={type.id}
                variant={isSelected ? "default" : "ghost"}
                className={`flex flex-col items-center justify-center h-16 p-2 rounded-lg transition-all ${
                  isSelected 
                    ? 'bg-primary/20 border-primary text-primary' 
                    : 'hover:bg-dark-lighter border-transparent hover:border-dark-lighter text-light'
                }`}
                onClick={() => onSelectType(type.id)}
              >
                <Icon className="h-5 w-5 mb-1" />
                <span className="text-xs">{type.label}</span>
              </Button>
            )
          })}
        </div>
      </Card>
      
      {/* 热门风格选择 */}
      <Card className="bg-glass border-dark-lighter p-4">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <span className="mr-2 text-secondary">🔥</span>
          热门风格
        </h2>
        
        {/* 桌面端：列表视图 */}
        <div className="hidden md:block space-y-2">
          {styles.map((style) => (
            <Button
              key={style.id}
              variant="ghost"
              className="w-full justify-start py-2 px-3 rounded-lg hover:bg-dark-lighter border-transparent hover:border-dark-lighter transition-all text-light"
              onClick={() => {}}
            >
              <span className={`w-3 h-3 rounded-full ${style.color} mr-2`} />
              {style.label}
            </Button>
          ))}
        </div>
        
        {/* 移动端：网格视图 */}
        <div className="grid grid-cols-2 md:hidden gap-2">
          {styles.map((style) => (
            <Button
              key={style.id}
              variant="ghost"
              className="flex items-center justify-center py-2 px-3 rounded-lg hover:bg-dark-lighter border-transparent hover:border-dark-lighter transition-all text-light"
              onClick={() => {}}
            >
              <span className={`w-3 h-3 rounded-full ${style.color} mr-2`} />
              <span className="text-sm">{style.label}</span>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}