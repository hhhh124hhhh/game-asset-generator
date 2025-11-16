export interface AssetGenerationParams {
  assetType: 'character' | 'item' | 'environment' | 'ui' | 'effect' | 'character-parts' | 'ui-badges'
  style: 'fantasy' | 'sci-fi' | 'cartoon' | 'pixel' | 'realistic'
  detailLevel: number
  colorPalette: string
  lighting: string
  aspectRatio: string
  resolution: string
  prompt: string
  model?: string // 新增模型选择字段
  autoTranslate?: boolean // 新增翻译开关选项
  negativePrompt?: string // 新增负面提示词字段
  quality?: 'low' | 'medium' | 'high' | 'ultra'
  characterName?: string
  enableConsistency?: boolean
  styleProfile?: StyleProfile
  characterProfile?: CharacterProfile
  // 以图生图相关参数
  referenceImage?: string
  img2imgStrength?: number
  controlNetType?: string
  generationMode?: 'text2img' | 'img2img'
}

// 新增：智能提示词优化器参数接口
export interface IntelligentAssetGenerationParams {
  prompt: string;
  assetType?: 'character' | 'item' | 'environment' | 'ui' | 'effect';
  style?: 'fantasy' | 'sci-fi' | 'cartoon' | 'pixel' | 'realistic';
  quality?: 'low' | 'medium' | 'high' | 'ultra';
  negativePrompt?: string;
  characterName?: string;
  enableConsistency?: boolean;
}

export interface GeneratedAsset {
  id: string
  prompt: string
  params: AssetGenerationParams
  imageUrl: string
  timestamp: number
  bookmarked: boolean
}

export interface GenerationHistoryItem {
  id: string
  prompt: string
  assetType: string
  style: string
  imageUrl: string
  timestamp: number
  params: AssetGenerationParams
}

export interface AssetCollection {
  id: string
  name: string
  description: string
  assets: GeneratedAsset[]
  created: number
}

export interface ApiError {
  message: string
  code?: string
}

export interface UserPreferences {
  defaultStyle: string
  defaultResolution: string
  autoSaveHistory: boolean
}

export interface StyleProfile {
  id: string
  name: string
  style: string
  colorPalette: string[]
  lighting: string
  qualityLevel: number
  aspectRatio: string
  technicalSpecs: {
    rendering: string
    detail: string
    texture: string
  }
  keywords: string[]
  negativeKeywords: string[]
}

export interface CharacterProfile {
  id: string
  name: string
  baseDescription: string
  appearance: {
    hair: string
    eyes: string
    skin: string
    build: string
  }
  clothing: {
    primary: string
    secondary: string
    accessories: string[]
  }
  personality: string[]
  poseStyle: string[]
  expressionStyle: string[]
  consistencyMarkers: string[]
}

export type AssetType = 
  | '角色' 
  | '道具物品' 
  | '环境场景' 
  | 'UI元素' 
  | '特效粒子' 
  | '角色部件' 
  | '图标徽章'

export type StyleType = 
  | 'Fantasy' 
  | 'Sci-Fi' 
  | 'Cartoon' 
  | 'Pixel Art' 
  | 'Realistic' 
  | 'Steampunk' 
  | 'Anime'

export type ColorPalette = 
  | 'Vibrant' 
  | 'Muted' 
  | 'Dark' 
  | 'Bright' 
  | 'Monochromatic'

export type LightingType = 
  | 'Soft' 
  | 'Hard' 
  | 'Dramatic' 
  | 'Neutral' 
  | 'Ethereal'

export type AspectRatio = 
  | '1:1' 
  | '4:3' 
  | '16:9' 
  | '3:4' 
  | '9:16'

export type Resolution = 
  | '512x512' 
  | '768x768' 
  | '1024x1024' 
  | '1024x1536' 
  | '1536x1024'