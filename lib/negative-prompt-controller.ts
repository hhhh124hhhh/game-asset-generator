import { AssetGenerationParams } from '@/types'

/**
 * 负面提示词质量控制系统
 * 提供智能负面提示词生成、验证和优化功能
 */

/**
 * 负面提示词质量等级
 */
export enum NegativePromptQuality {
  LOW = 'low',      // 基础负面提示词
  MEDIUM = 'medium', // 中等质量，包含常见问题
  HIGH = 'high',     // 高质量，针对特定资产类型优化
  EXPERT = 'expert'  // 专家级，精细化控制
}

/**
 * 资产类型映射表（英文 -> 中文）
 */
const ASSET_TYPE_MAPPING = {
  'character': '角色精灵',
  'item': '道具物品',
  'environment': '场景背景',
  'ui': 'UI元素',
  'effect': '特效动画'
}

/**
 * 资产类型对应的负面提示词模板
 */
const ASSET_TYPE_NEGATIVE_TEMPLATES = {
  '角色精灵': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'bad anatomy', 'poorly drawn hands', 'extra limbs'],
    high: ['blurry', 'low quality', 'distorted', 'bad anatomy', 'poorly drawn hands', 'extra limbs', 'missing limbs', 'floating limbs', 'disconnected limbs', 'malformed hands', 'out of frame'],
    expert: ['blurry', 'low quality', 'distorted', 'bad anatomy', 'poorly drawn hands', 'extra limbs', 'missing limbs', 'floating limbs', 'disconnected limbs', 'malformed hands', 'out of frame', 'long neck', 'mutated hands', 'extra fingers', 'fewer fingers', 'bad proportions', 'deformed']
  },
  '道具物品': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'unrecognizable shape', 'poor detail', 'artifacts'],
    high: ['blurry', 'low quality', 'distorted', 'unrecognizable shape', 'poor detail', 'artifacts', 'noise', 'pixelated', 'oversaturated', 'undersaturated'],
    expert: ['blurry', 'low quality', 'distorted', 'unrecognizable shape', 'poor detail', 'artifacts', 'noise', 'pixelated', 'oversaturated', 'undersaturated', 'bad lighting', 'incorrect shadows', 'unrealistic materials']
  },
  '场景背景': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'flat perspective', 'bad composition', 'inconsistent lighting'],
    high: ['blurry', 'low quality', 'distorted', 'flat perspective', 'bad composition', 'inconsistent lighting', 'repetitive patterns', 'tiling visible', 'seam lines'],
    expert: ['blurry', 'low quality', 'distorted', 'flat perspective', 'bad composition', 'inconsistent lighting', 'repetitive patterns', 'tiling visible', 'seam lines', 'atmospheric perspective wrong', 'depth of field incorrect']
  },
  'UI元素': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'pixelated', 'aliased edges', 'inconsistent style'],
    high: ['blurry', 'low quality', 'distorted', 'pixelated', 'aliased edges', 'inconsistent style', 'unreadable text', 'bad alignment', 'incorrect proportions'],
    expert: ['blurry', 'low quality', 'distorted', 'pixelated', 'aliased edges', 'inconsistent style', 'unreadable text', 'bad alignment', 'incorrect proportions', 'non-scalable design', 'poor contrast']
  },
  '图标徽章': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'complex details', 'unclear silhouette', 'bad recognition'],
    high: ['blurry', 'low quality', 'distorted', 'complex details', 'unclear silhouette', 'bad recognition', 'too many colors', 'poor scalability', 'intricate details'],
    expert: ['blurry', 'low quality', 'distorted', 'complex details', 'unclear silhouette', 'bad recognition', 'too many colors', 'poor scalability', 'intricate details', 'negative space issues', 'visual clutter']
  },
  '特效动画': {
    low: ['blurry', 'low quality', 'distorted'],
    medium: ['blurry', 'low quality', 'distorted', 'static appearance', 'no motion blur', 'unrealistic effects'],
    high: ['blurry', 'low quality', 'distorted', 'static appearance', 'no motion blur', 'unrealistic effects', 'wrong particle behavior', 'bad timing', 'inconsistent animation'],
    expert: ['blurry', 'low quality', 'distorted', 'static appearance', 'no motion blur', 'unrealistic effects', 'wrong particle behavior', 'bad timing', 'inconsistent animation', 'physics incorrect', 'lighting interaction wrong']
  }
}

/**
 * 风格映射表（英文 -> 中文）
 */
const STYLE_MAPPING = {
  'pixel': '像素风',
  'cartoon': '卡通风',
  'realistic': '写实风',
  'fantasy': '手绘风',
  'sci-fi': '低多边形'
}

/**
 * 风格对应的负面提示词
 */
const STYLE_NEGATIVE_PROMPTS = {
  '像素风': ['smooth', 'gradient', 'anti-aliased', 'photorealistic', '3D render'],
  '卡通风': ['realistic', 'photorealistic', 'gritty', 'dark', 'hyperrealistic'],
  '写实风': ['cartoon', 'anime', 'stylized', 'flat colors', 'simple shapes'],
  '手绘风': ['digital art', 'photorealistic', '3D render', 'vector art', 'perfect lines'],
  '低多边形': ['high poly', 'detailed', 'realistic', 'smooth surfaces', 'organic shapes']
}

/**
 * 通用高质量负面提示词库
 */
const UNIVERSAL_NEGATIVE_PROMPTS = [
  // 基础质量问题
  'low quality',
  'worst quality',
  'blurry',
  'distorted',
  'artifact',
  'noise',
  'pixelated',
  'compression artifacts',
  'jpeg artifacts',
  'ugly',
  'bad art',
  'amateur',
  'poorly drawn',
  
  // 抽象效果防止
  'abstract',
  'surreal',
  'unrealistic',
  'dreamlike',
  'ethereal',
  'fantastical',
  'stylized beyond recognition',
  'overly artistic',
  'impressionistic',
  'expressionistic',
  'non-representational',
  'conceptual',
  'metaphorical',
  'symbolic',
  
  // 形状和定义问题
  'vague shapes',
  'undefined forms',
  'blurry outlines',
  'soft edges',
  'lost details',
  'indistinct features',
  'unclear definition',
  'poor focus',
  'out of focus',
  'depth of field issues',
  
  // 色彩和光照问题
  'oversaturated',
  'undersaturated',
  'bad lighting',
  'incorrect shadows',
  'flat lighting',
  'harsh lighting',
  'color cast',
  'wrong colors',
  'inconsistent colors',
  
  // 解剖和结构问题
  'bad anatomy',
  'disproportioned',
  'malformed',
  'deformed',
  'mutated',
  'extra limbs',
  'missing limbs',
  'floating limbs',
  'disconnected limbs',
  'bad hands',
  'missing fingers',
  'extra fingers',
  'fewer fingers',
  'bad proportions',
  'out of frame',
  'cropped',
  'cut off',
  
  // 游戏素材特定问题
  'not game ready',
  'unusable in game',
  'wrong format',
  'inconsistent style',
  'does not match game aesthetic',
  'poor optimization',
  'high poly count',
  'bad topology',
  
  // 其他问题
  'watermark',
  'signature',
  'text',
  'username',
  'logo',
  'title',
  'border',
  'frame',
  'duplicate'
]

/**
 * 生成智能负面提示词
 * @param params 生成参数
 * @param quality 质量等级
 * @returns 优化后的负面提示词
 */
export function generateNegativePrompt(
  params: AssetGenerationParams, 
  quality: NegativePromptQuality = NegativePromptQuality.MEDIUM
): string {
  const { assetType, style, negativePrompt: userNegativePrompt } = params
  
  let negativePrompts: string[] = []
  
  // 1. 添加用户自定义负面提示词
  if (userNegativePrompt) {
    negativePrompts.push(...userNegativePrompt.split(',').map(p => p.trim()))
  }
  
  // 2. 添加资产类型特定的负面提示词
  if (assetType && ASSET_TYPE_MAPPING[assetType]) {
    const chineseAssetType = ASSET_TYPE_MAPPING[assetType]
    const assetTypeTemplate = ASSET_TYPE_NEGATIVE_TEMPLATES[chineseAssetType as keyof typeof ASSET_TYPE_NEGATIVE_TEMPLATES]
    const assetPrompts = assetTypeTemplate[quality]
    negativePrompts.push(...assetPrompts)
  }
  
  // 3. 添加风格特定的负面提示词
  if (style && STYLE_MAPPING[style]) {
    const chineseStyle = STYLE_MAPPING[style]
    const stylePrompts = STYLE_NEGATIVE_PROMPTS[chineseStyle as keyof typeof STYLE_NEGATIVE_PROMPTS]
    negativePrompts.push(...stylePrompts)
  }
  
  // 4. 根据质量等级添加通用负面提示词
  const universalPrompts = getUniversalPromptsByQuality(quality)
  negativePrompts.push(...universalPrompts)
  
  // 5. 去重并清理
  negativePrompts = Array.from(new Set(negativePrompts)).filter(p => p.length > 0)
  
  return negativePrompts.join(', ')
}

/**
 * 根据质量等级获取通用负面提示词
 * @param quality 质量等级
 * @returns 通用负面提示词数组
 */
function getUniversalPromptsByQuality(quality: NegativePromptQuality): string[] {
  switch (quality) {
    case NegativePromptQuality.LOW:
      return UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 5) // 前5个基础提示词
    case NegativePromptQuality.MEDIUM:
      return UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 15) // 前15个中等质量提示词
    case NegativePromptQuality.HIGH:
      return UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 25) // 前25个高质量提示词
    case NegativePromptQuality.EXPERT:
      return UNIVERSAL_NEGATIVE_PROMPTS // 全部专家级提示词
    default:
      return UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 15)
  }
}

/**
 * 验证负面提示词质量
 * @param negativePrompt 负面提示词
 * @returns 验证结果
 */
export function validateNegativePrompt(negativePrompt: string): {
  isValid: boolean
  quality: NegativePromptQuality
  issues: string[]
  suggestions: string[]
} {
  if (!negativePrompt || negativePrompt.trim().length === 0) {
    return {
      isValid: false,
      quality: NegativePromptQuality.LOW,
      issues: ['负面提示词为空'],
      suggestions: ['建议添加基础负面提示词，如 "low quality, blurry"']
    }
  }
  
  const prompts = negativePrompt.split(',').map(p => p.trim().toLowerCase())
  const issues: string[] = []
  const suggestions: string[] = []
  
  // 检查基础质量
  const hasBasicQuality = prompts.some(p => 
    UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 5).includes(p)
  )
  
  if (!hasBasicQuality) {
    issues.push('缺少基础质量控制词')
    suggestions.push('建议添加 "low quality, blurry, distorted" 等基础词')
  }
  
  // 检查是否有过短或无效的提示词
  const invalidPrompts = prompts.filter(p => p.length < 2)
  if (invalidPrompts.length > 0) {
    issues.push(`存在无效提示词: ${invalidPrompts.join(', ')}`)
    suggestions.push('移除过短的无效提示词')
  }
  
  // 评估质量等级
  let quality = NegativePromptQuality.LOW
  if (prompts.length >= 10) {
    quality = NegativePromptQuality.EXPERT
  } else if (prompts.length >= 7) {
    quality = NegativePromptQuality.HIGH
  } else if (prompts.length >= 4) {
    quality = NegativePromptQuality.MEDIUM
  }
  
  return {
    isValid: issues.length === 0,
    quality,
    issues,
    suggestions
  }
}

/**
 * 优化现有负面提示词
 * @param currentNegativePrompt 当前负面提示词
 * @param params 生成参数
 * @param targetQuality 目标质量等级
 * @returns 优化后的负面提示词
 */
export function optimizeNegativePrompt(
  currentNegativePrompt: string,
  params: AssetGenerationParams,
  targetQuality: NegativePromptQuality = NegativePromptQuality.HIGH
): string {
  // 验证当前负面提示词
  const validation = validateNegativePrompt(currentNegativePrompt)
  
  // 如果当前质量已经达到目标，返回原提示词
  if (validation.quality === targetQuality && validation.isValid) {
    return currentNegativePrompt
  }
  
  // 生成新的负面提示词
  const optimizedParams = {
    ...params,
    negativePrompt: currentNegativePrompt
  }
  
  return generateNegativePrompt(optimizedParams, targetQuality)
}

/**
 * 获取负面提示词质量统计信息
 * @param negativePrompt 负面提示词
 * @returns 统计信息
 */
export function getNegativePromptStats(negativePrompt: string): {
  totalWords: number
  uniqueWords: number
  qualityLevel: NegativePromptQuality
  coverage: {
    basic: number
    advanced: number
    expert: number
  }
} {
  if (!negativePrompt) {
    return {
      totalWords: 0,
      uniqueWords: 0,
      qualityLevel: NegativePromptQuality.LOW,
      coverage: { basic: 0, advanced: 0, expert: 0 }
    }
  }
  
  const prompts = negativePrompt.split(',').map(p => p.trim().toLowerCase())
  const uniquePrompts = Array.from(new Set(prompts))
  
  // 计算覆盖率
  const basicPrompts = UNIVERSAL_NEGATIVE_PROMPTS.slice(0, 5)
  const advancedPrompts = UNIVERSAL_NEGATIVE_PROMPTS.slice(5, 15)
  const expertPrompts = UNIVERSAL_NEGATIVE_PROMPTS.slice(15)
  
  const basicCoverage = uniquePrompts.filter(p => basicPrompts.includes(p)).length
  const advancedCoverage = uniquePrompts.filter(p => advancedPrompts.includes(p)).length
  const expertCoverage = uniquePrompts.filter(p => expertPrompts.includes(p)).length
  
  // 确定质量等级
  let qualityLevel = NegativePromptQuality.LOW
  if (uniquePrompts.length >= 10) {
    qualityLevel = NegativePromptQuality.EXPERT
  } else if (uniquePrompts.length >= 7) {
    qualityLevel = NegativePromptQuality.HIGH
  } else if (uniquePrompts.length >= 4) {
    qualityLevel = NegativePromptQuality.MEDIUM
  }
  
  return {
    totalWords: prompts.length,
    uniqueWords: uniquePrompts.length,
    qualityLevel,
    coverage: {
      basic: basicCoverage,
      advanced: advancedCoverage,
      expert: expertCoverage
    }
  }
}