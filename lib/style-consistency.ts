/**
 * 风格一致性和角色保持系统
 * 确保游戏资产系列生成的一致性和连贯性
 */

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

export interface ConsistencyRule {
  id: string
  type: 'style' | 'character' | 'environment' | 'item'
  priority: number
  conditions: Record<string, any>
  actions: {
    addKeywords?: string[]
    removeKeywords?: string[]
    modifyParameters?: Record<string, any>
  }
}

/**
 * 预定义风格配置文件
 */
export const STYLE_PROFILES: Record<string, StyleProfile> = {
  'fantasy-realistic': {
    id: 'fantasy-realistic',
    name: '奇幻写实风格',
    style: 'fantasy',
    colorPalette: ['#8B4513', '#FFD700', '#4B0082', '#228B22', '#DC143C'],
    lighting: 'dramatic cinematic lighting, volumetric rays, god rays',
    qualityLevel: 9,
    aspectRatio: '2:3',
    technicalSpecs: {
      rendering: 'ray tracing, global illumination',
      detail: 'hyper-detailed, intricate patterns, fine textures',
      texture: 'realistic materials, weathered surfaces, organic textures'
    },
    keywords: [
      'fantasy art style', 'medieval inspiration', 'mythological themes',
      'enchanted atmosphere', 'magical elements', 'organic shapes',
      'natural materials', 'realistic proportions'
    ],
    negativeKeywords: [
      'modern', 'contemporary', 'futuristic', 'anime', 'cartoon',
      'abstract', 'geometric', 'minimalist'
    ]
  },
  'scifi-cyberpunk': {
    id: 'scifi-cyberpunk',
    name: '科幻赛博朋克风格',
    style: 'scifi',
    colorPalette: ['#00FFFF', '#FF00FF', '#FFFF00', '#0000FF', '#FF0000'],
    lighting: 'neon lighting, cyberpunk atmosphere, holographic glow',
    qualityLevel: 8,
    aspectRatio: '16:9',
    technicalSpecs: {
      rendering: 'digital rendering, cyber effects',
      detail: 'high-tech details, circuit patterns, mechanical precision',
      texture: 'synthetic materials, metallic surfaces, holographic elements'
    },
    keywords: [
      'cyberpunk style', 'high tech', 'neon noir', 'dystopian future',
      'mechanical details', 'digital aesthetics', 'advanced technology',
      'urban decay', 'corporate dominance'
    ],
    negativeKeywords: [
      'medieval', 'fantasy', 'nature', 'organic', 'traditional',
      'historical', 'vintage', 'rustic'
    ]
  },
  'cartoon-friendly': {
    id: 'cartoon-friendly',
    name: '卡通友好风格',
    style: 'cartoon',
    colorPalette: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
    lighting: 'soft warm lighting, gentle shadows',
    qualityLevel: 6,
    aspectRatio: '1:1',
    technicalSpecs: {
      rendering: 'cel shading, clean lines',
      detail: 'simple shapes, clear forms',
      texture: 'flat colors, smooth gradients'
    },
    keywords: [
      'cartoon style', 'friendly appearance', 'rounded shapes',
      'bright colors', 'simple outlines', 'exaggerated features',
      'playful design', 'stylized proportions', 'clean animation style'
    ],
    negativeKeywords: [
      'realistic', 'photorealistic', 'gritty', 'dark', 'mature',
      'complex', 'detailed', 'textured'
    ]
  },
  'pixel-retro': {
    id: 'pixel-retro',
    name: '像素复古风格',
    style: 'pixel',
    colorPalette: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'],
    lighting: 'flat lighting, no gradients',
    qualityLevel: 5,
    aspectRatio: '1:1',
    technicalSpecs: {
      rendering: 'pixel art rendering',
      detail: 'limited detail, blocky shapes',
      texture: 'pixelated texture, retro aesthetic'
    },
    keywords: [
      'pixel art style', 'retro gaming', 'limited color palette',
      'blocky shapes', 'pixelated texture', '8-bit aesthetic',
      '16-bit colors', 'sprite design', 'game asset ready'
    ],
    negativeKeywords: [
      'smooth', 'gradient', 'realistic', 'photorealistic', 'modern',
      'high resolution', 'detailed', 'anti-aliased'
    ]
  }
}

/**
 * 角色一致性配置
 */
export class CharacterConsistencyManager {
  private profiles: Map<string, CharacterProfile> = new Map()
  private consistencyRules: ConsistencyRule[] = []

  constructor() {
    this.initializeDefaultRules()
  }

  /**
   * 初始化默认一致性规则
   */
  private initializeDefaultRules() {
    this.consistencyRules = [
      {
        id: 'character-base-consistency',
        type: 'character',
        priority: 10,
        conditions: { assetType: 'character' },
        actions: {
          addKeywords: ['consistent character design', 'recognizable features'],
          modifyParameters: { seed: 'consistent' }
        }
      },
      {
        id: 'style-consistency',
        type: 'style',
        priority: 9,
        conditions: { hasStyleProfile: true },
        actions: {
          addKeywords: ['consistent art style', 'unified aesthetic']
        }
      },
      {
        id: 'color-palette-consistency',
        type: 'style',
        priority: 8,
        conditions: { hasColorPalette: true },
        actions: {
          modifyParameters: { colorPalette: 'consistent' }
        }
      }
    ]
  }

  /**
   * 创建角色配置文件
   */
  createCharacterProfile(
    id: string,
    name: string,
    baseDescription: string,
    appearance: any,
    clothing: any
  ): CharacterProfile {
    const profile: CharacterProfile = {
      id,
      name,
      baseDescription,
      appearance,
      clothing,
      personality: ['brave', 'determined', 'friendly'],
      poseStyle: ['dynamic', 'heroic', 'confident'],
      expressionStyle: ['determined', 'focused', 'serene'],
      consistencyMarkers: this.generateConsistencyMarkers(appearance, clothing)
    }

    this.profiles.set(id, profile)
    return profile
  }

  /**
   * 生成一致性标记
   */
  private generateConsistencyMarkers(appearance: any, clothing: any): string[] {
    const markers = []

    // 外观标记
    if (appearance.hair) markers.push(`hair: ${appearance.hair}`)
    if (appearance.eyes) markers.push(`eyes: ${appearance.eyes}`)
    if (appearance.skin) markers.push(`skin: ${appearance.skin}`)

    // 服装标记
    if (clothing.primary) markers.push(`primary outfit: ${clothing.primary}`)
    if (clothing.secondary) markers.push(`secondary outfit: ${clothing.secondary}`)

    // 配饰标记
    if (clothing.accessories && clothing.accessories.length > 0) {
      markers.push(`accessories: ${clothing.accessories.join(', ')}`)
    }

    return markers
  }

  /**
   * 应用角色一致性到提示词
   */
  applyCharacterConsistency(
    prompt: string,
    characterId: string,
    context?: string
  ): string {
    const profile = this.profiles.get(characterId)
    if (!profile) return prompt

    let enhancedPrompt = prompt

    // 1. 添加基础描述
    enhancedPrompt = `${profile.baseDescription}, ${enhancedPrompt}`

    // 2. 添加一致性标记
    if (profile.consistencyMarkers.length > 0) {
      enhancedPrompt += `, ${profile.consistencyMarkers.join(', ')}`
    }

    // 3. 根据上下文添加特定元素
    if (context) {
      enhancedPrompt = this.applyContextualEnhancements(enhancedPrompt, profile, context)
    }

    // 4. 添加角色特征关键词
    enhancedPrompt += `, consistent character design, recognizable features`

    return enhancedPrompt
  }

  /**
   * 应用上下文增强
   */
  private applyContextualEnhancements(
    prompt: string,
    profile: CharacterProfile,
    context: string
  ): string {
    let enhanced = prompt

    // 根据上下文添加相应的姿势或表情
    if (context.includes('action') || context.includes('battle')) {
      const pose = profile.poseStyle[Math.floor(Math.random() * profile.poseStyle.length)]
      enhanced += `, ${pose} pose`
    }

    if (context.includes('portrait') || context.includes('face')) {
      const expression = profile.expressionStyle[Math.floor(Math.random() * profile.expressionStyle.length)]
      enhanced += `, ${expression} expression`
    }

    return enhanced
  }

  /**
   * 获取角色配置文件
   */
  getCharacterProfile(id: string): CharacterProfile | undefined {
    return this.profiles.get(id)
  }

  /**
   * 更新角色配置文件
   */
  updateCharacterProfile(id: string, updates: Partial<CharacterProfile>): boolean {
    const profile = this.profiles.get(id)
    if (!profile) return false

    const updatedProfile = { ...profile, ...updates }
    this.profiles.set(id, updatedProfile)
    return true
  }
}

/**
 * 风格一致性管理器
 */
export class StyleConsistencyManager {
  private activeProfile: StyleProfile | null = null
  private customRules: ConsistencyRule[] = []

  /**
   * 设置活动风格配置文件
   */
  setActiveProfile(profileId: string): boolean {
    const profile = STYLE_PROFILES[profileId]
    if (!profile) return false

    this.activeProfile = profile
    return true
  }

  /**
   * 应用风格一致性到提示词
   */
  applyStyleConsistency(prompt: string, params: any = {}): string {
    if (!this.activeProfile) return prompt

    let enhancedPrompt = prompt

    // 1. 添加风格关键词
    if (this.activeProfile.keywords.length > 0) {
      enhancedPrompt += `, ${this.activeProfile.keywords.join(', ')}`
    }

    // 2. 添加光照描述
    if (this.activeProfile.lighting) {
      enhancedPrompt += `, ${this.activeProfile.lighting}`
    }

    // 3. 添加技术规格
    const { rendering, detail, texture } = this.activeProfile.technicalSpecs
    enhancedPrompt += `, ${rendering}, ${detail}, ${texture}`

    // 4. 添加质量参数
    enhancedPrompt += `, quality level ${this.activeProfile.qualityLevel}`

    // 5. 添加宽高比
    if (this.activeProfile.aspectRatio) {
      enhancedPrompt += `, ${this.activeProfile.aspectRatio} aspect ratio`
    }

    // 6. 应用自定义规则
    enhancedPrompt = this.applyCustomRules(enhancedPrompt, params)

    return enhancedPrompt
  }

  /**
   * 应用自定义规则
   */
  private applyCustomRules(prompt: string, params: any): string {
    let enhanced = prompt

    for (const rule of this.customRules) {
      if (this.evaluateRuleConditions(rule.conditions, params)) {
        if (rule.actions.addKeywords) {
          enhanced += `, ${rule.actions.addKeywords.join(', ')}`
        }

        if (rule.actions.modifyParameters) {
          // 这里可以修改参数，实际实现中需要更复杂的逻辑
        }
      }
    }

    return enhanced
  }

  /**
   * 评估规则条件
   */
  private evaluateRuleConditions(conditions: Record<string, any>, params: any): boolean {
    for (const [key, value] of Object.entries(conditions)) {
      if (params[key] !== value) {
        return false
      }
    }
    return true
  }

  /**
   * 生成一致的负面提示词
   */
  generateConsistentNegativePrompt(): string {
    if (!this.activeProfile) return ''

    const negativeKeywords = [
      ...this.activeProfile.negativeKeywords,
      'inconsistent style', 'varying quality', 'mixed aesthetics'
    ]

    return negativeKeywords.join(', ')
  }

  /**
   * 获取当前活动配置文件
   */
  getActiveProfile(): StyleProfile | null {
    return this.activeProfile
  }

  /**
   * 添加自定义规则
   */
  addCustomRule(rule: ConsistencyRule): void {
    this.customRules.push(rule)
    // 按优先级排序
    this.customRules.sort((a, b) => b.priority - a.priority)
  }
}

/**
 * 一致性系统主控制器
 */
export class ConsistencySystem {
  private characterManager: CharacterConsistencyManager
  private styleManager: StyleConsistencyManager

  constructor() {
    this.characterManager = new CharacterConsistencyManager()
    this.styleManager = new StyleConsistencyManager()
  }

  /**
   * 应用所有一致性规则
   */
  applyConsistency(
    prompt: string,
    options: {
      characterId?: string
      styleProfileId?: string
      context?: string
      params?: any
    } = {}
  ): {
    enhancedPrompt: string
    negativePrompt: string
    appliedRules: string[]
  } {
    const appliedRules: string[] = []
    let enhancedPrompt = prompt

    // 1. 应用风格一致性
    if (options.styleProfileId) {
      const styleApplied = this.styleManager.setActiveProfile(options.styleProfileId)
      if (styleApplied) {
        enhancedPrompt = this.styleManager.applyStyleConsistency(enhancedPrompt, options.params)
        appliedRules.push(`style-profile: ${options.styleProfileId}`)
      }
    }

    // 2. 应用角色一致性
    if (options.characterId) {
      enhancedPrompt = this.characterManager.applyCharacterConsistency(
        enhancedPrompt,
        options.characterId,
        options.context
      )
      appliedRules.push(`character-consistency: ${options.characterId}`)
    }

    // 3. 生成一致的负面提示词
    const negativePrompt = this.styleManager.generateConsistentNegativePrompt()

    return {
      enhancedPrompt,
      negativePrompt,
      appliedRules
    }
  }

  /**
   * 创建角色配置文件
   */
  createCharacter(
    id: string,
    name: string,
    baseDescription: string,
    appearance: any,
    clothing: any
  ): CharacterProfile {
    return this.characterManager.createCharacterProfile(id, name, baseDescription, appearance, clothing)
  }

  /**
   * 获取角色管理器
   */
  getCharacterManager(): CharacterConsistencyManager {
    return this.characterManager
  }

  /**
   * 获取风格管理器
   */
  getStyleManager(): StyleConsistencyManager {
    return this.styleManager
  }
}

/**
 * 全局一致性系统实例
 */
export const consistencySystem = new ConsistencySystem()

/**
 * 便捷函数：应用一致性
 */
export function applyConsistency(
  prompt: string,
  characterId?: string,
  styleProfileId?: string,
  context?: string
) {
  return consistencySystem.applyConsistency(prompt, {
    characterId,
    styleProfileId,
    context
  })
}