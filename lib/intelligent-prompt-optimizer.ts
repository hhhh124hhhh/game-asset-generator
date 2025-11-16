/**
 * 智能提示词优化系统
 * 基于Game_Asset_Prompts_Guide.md和最新AI图像生成技术
 */

import { AssetGenerationParams } from '@/types'
import { 
  generateNegativePrompt, 
  validateNegativePrompt, 
  optimizeNegativePrompt,
  NegativePromptQuality 
} from './negative-prompt-controller'

import {
  consistencySystem,
  applyConsistency,
  StyleProfile,
  CharacterProfile
} from './style-consistency'

export interface PromptOptimizationResult {
  optimizedPrompt: string;
  negativePrompt: string;
  qualityScore: number;
  suggestions: string[];
  assetType?: string;
  detectedStyle?: string;
  complexity?: number;
  missingElements?: string[];
  appliedTemplate?: string;
  negativePromptQuality?: NegativePromptQuality;
  styleProfile?: StyleProfile;
  characterProfile?: CharacterProfile;
  consistencyApplied?: boolean;
}

/**
 * 提示词模板系统
 */
const PROMPT_TEMPLATES = {
  character: {
    fantasy: {
      template: "[profession] [race], [appearance], [clothing], [pose], [expression], [environment], fantasy art style, [technical_params]",
      components: {
        profession: ["elf mage", "human knight", "dwarf warrior", "dragon priest", "shadow assassin"],
        race: ["elf", "human", "dwarf", "orc", "dragonborn", "halfling"],
        appearance: ["silver long hair", "glowing eyes", "delicate features", "majestic aura", "mysterious face"],
        clothing: ["ornate robe", "shining armor", "magic accessories", "ancient runes", "energy weapons"],
        pose: ["casting pose", "battle ready", "standing gaze", "walking exploration", "meditation state"],
        expression: ["focused expression", "confident smile", "serious face", "mysterious gaze", "majestic posture"],
        environment: ["magical forest", "ancient castle", "mysterious altar", "battlefield ruins", "sky floating island"]
      }
    },
    scifi: {
      template: "[character_type] [features], [equipment], [action], [environment], sci-fi style, [technical_params]",
      components: {
        character_type: ["mechanical warrior", "AI robot", "space explorer", "cyber assassin", "genetically modified human"],
        features: ["glowing armor", "mechanical limbs", "holographic mask", "energy core", "nanomaterials"],
        equipment: ["plasma weapons", "energy shields", "jetpacks", "holographic devices", "quantum devices"],
        action: ["battle stance", "operating console", "space walking", "hacker attack", "scanning detection"],
        environment: ["future city", "space station", "alien landscape", "virtual space", "ruined city"]
      }
    }
  },
  item: {
    weapon: {
      template: "[weapon_type] [material_features], [decorative_elements], [effects], [style], game asset, [technical_params]",
      components: {
        weapon_type: ["magic sword", "energy gun", "battle axe", "magic staff", "bow and arrow"],
        material_features: ["steel blade", "crystal inlay", "energy core", "ancient metal", "glowing material"],
        decorative_elements: ["rune carving", "gem decoration", "complex patterns", "mysterious symbols", "tech texture"],
        effects: ["glowing effect", "energy aura", "magic halo", "particle effects", "holographic projection"]
      }
    }
  },
  environment: {
    fantasy: {
      template: "[environment_type] [features], [time_atmosphere], [natural_elements], [architecture], fantasy style, [technical_params]",
      components: {
        environment_type: ["magical forest", "sky floating island", "underground cave", "ancient castle", "mysterious ruins"],
        features: ["glowing plants", "ancient trees", "crystal structures", "magical energy", "mysterious fog"],
        time_atmosphere: ["dawn time", "moonlight shining", "dusk afterglow", "starry night", "morning mist"],
        natural_elements: ["waterfall", "ancient trees", "flowers", "rocks", "rivers"],
        architecture: ["spire", "arch bridge", "city walls", "altar", "statue"]
      }
    }
  }
}

/**
 * 便捷函数：优化提示词
 */
export function optimizePrompt(
  userPrompt: string, 
  params: AssetGenerationParams
): PromptOptimizationResult {
  const optimizer = new IntelligentPromptOptimizer(params)
  return optimizer.optimizePrompt(userPrompt)
}

/**
 * 便捷函数：批量优化提示词
 */
export function optimizePromptsBatch(
  prompts: string[], 
  params: AssetGenerationParams
): PromptOptimizationResult[] {
  return prompts.map(prompt => optimizePrompt(prompt, params))
}

/**
 * 质量评估关键词库
 */
const QUALITY_KEYWORDS = {
  high: [
    "masterpiece", "best quality", "ultra detailed", "8k resolution", "photorealistic",
    "professional", "cinematic lighting", "epic composition", "award winning", "trending on artstation"
  ],
  medium: [
    "high quality", "detailed", "clear", "well designed", "good composition",
    "proper lighting", "clean lines", "consistent style"
  ],
  low: [
    "basic", "simple", "clean design", "clear shapes", "recognizable"
  ]
}

/**
 * 风格一致性关键词
 */
const STYLE_CONSISTENCY = {
  fantasy: [
    "fantasy art style", "magical elements", "mystical atmosphere", "medieval inspiration",
    "mythological themes", "enchanted lighting", "organic shapes", "natural materials"
  ],
  scifi: [
    "sci-fi style", "futuristic elements", "high tech", "mechanical details", "digital aesthetics",
    "neon lighting", "geometric shapes", "synthetic materials", "advanced technology"
  ],
  cartoon: [
    "cartoon style", "rounded shapes", "bright colors", "simple outlines", "exaggerated features",
    "friendly appearance", "playful design", "stylized proportions", "clean animation style"
  ],
  pixel: [
    "pixel art style", "retro gaming", "limited color palette", "blocky shapes", "pixelated texture",
    "8-bit aesthetic", "16-bit colors", "sprite design", "game asset ready"
  ]
}

/**
 * 负面提示词库
 */
const NEGATIVE_PROMPTS = {
  universal: [
    "low quality", "blurry", "distorted", "deformed", "ugly", "bad anatomy",
    "extra limbs", "missing limbs", "fused fingers", "too many fingers",
    "watermark", "text", "signature", "username", "logo"
  ],
  character: [
    "bad proportions", "distorted face", "asymmetric eyes", "weird hands",
    "unnatural pose", "broken anatomy", "mutated", "disfigured"
  ],
  environment: [
    "flat perspective", "bad composition", "empty space", "cluttered",
    "inconsistent lighting", "wrong shadows", "artificial look"
  ]
}

/**
 * 智能提示词优化器
 */
export class IntelligentPromptOptimizer {
  private params: AssetGenerationParams

  constructor(params: AssetGenerationParams) {
    this.params = params
  }

  /**
   * 主优化函数
   */
    optimizePrompt(userPrompt: string): PromptOptimizationResult {
      // 1. 分析用户输入
      const analysis = this.analyzeUserInput(userPrompt)
      
      // 2. 选择最佳模板
      const template = this.selectBestTemplate(analysis)
      
      // 3. 构建优化提示词
      let optimizedPrompt = this.buildOptimizedPrompt(userPrompt, analysis, template)
      
      // 4. 增强提示词具体性和相关性
      optimizedPrompt = this.enhancePromptSpecificity(optimizedPrompt, analysis)
      
      // 5. 应用风格一致性（如果启用）
      let consistencyApplied = false
      let styleProfile: StyleProfile | undefined
      let characterProfile: CharacterProfile | undefined
      
      if (this.params.enableConsistency) {
        const consistencyResult = this.applyStyleConsistency(optimizedPrompt, analysis)
        if (consistencyResult) {
          optimizedPrompt = consistencyResult.prompt
          styleProfile = consistencyResult.styleProfile
          characterProfile = consistencyResult.characterProfile
          consistencyApplied = true
        }
      }
      
      // 5. 生成负面提示词
      const negativePrompt = this.generateNegativePrompt()
      
      // 6. 验证负面提示词质量
      const negativePromptValidation = validateNegativePrompt(negativePrompt)
      
      // 7. 计算质量评分
      const qualityScore = this.calculateQualityScore(optimizedPrompt)
      
      // 8. 生成改进建议
      const suggestions = this.generateSuggestions(analysis, qualityScore)
      
      // 9. 识别增强项
      const enhancements = this.identifyEnhancements(userPrompt, optimizedPrompt)

      return {
        optimizedPrompt,
        negativePrompt,
        qualityScore,
        suggestions,
        assetType: analysis.assetType,
        detectedStyle: analysis.style,
        complexity: this.convertComplexityToNumber(analysis.complexity),
        missingElements: analysis.missingElements,
        appliedTemplate: template?.name,
        negativePromptQuality: negativePromptValidation.quality,
        styleProfile,
        characterProfile,
        consistencyApplied
      }
    }

  /**
   * 分析用户输入
   */
  private analyzeUserInput(prompt: string) {
    const analysis = {
      assetType: this.detectAssetType(prompt),
      style: this.detectStyle(prompt),
      complexity: this.assessComplexity(prompt),
      missingElements: this.identifyMissingElements(prompt),
      quality: this.assessQuality(prompt)
    }

    return analysis
  }

  /**
   * 检测素材类型
   */
  private detectAssetType(prompt: string): string {
    const typeKeywords = {
      character: ["人", "角色", "英雄", "战士", "法师", "精灵", "机器人", "character", "hero", "warrior"],
      item: ["剑", "武器", "道具", "装备", "物品", "sword", "weapon", "item", "equipment"],
      environment: ["森林", "城堡", "城市", "背景", "环境", "forest", "castle", "city", "background"],
      ui: ["按钮", "界面", "图标", "UI", "button", "interface", "icon"]
    }

    for (const [type, keywords] of Object.entries(typeKeywords)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword.toLowerCase()))) {
        return type
      }
    }

    return this.params.assetType
  }

  /**
   * 检测风格
   */
  private detectStyle(prompt: string): string {
    const styleKeywords = {
      fantasy: ["奇幻", "魔法", "精灵", "龙", "fantasy", "magic", "elf", "dragon"],
      scifi: ["科幻", "未来", "机器人", "太空", "sci-fi", "future", "robot", "space"],
      cartoon: ["卡通", "可爱", "圆润", "cartoon", "cute", "round"],
      pixel: ["像素", "复古", "8位", "pixel", "retro", "8bit"]
    }

    for (const [style, keywords] of Object.entries(styleKeywords)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword.toLowerCase()))) {
        return style
      }
    }

    return this.params.style || 'fantasy'
  }

  /**
   * 评估复杂度
   */
  private assessComplexity(prompt: string): 'low' | 'medium' | 'high' {
    const wordCount = prompt.split(/\s+/).length
    const detailKeywords = ["详细", "精细", "复杂", "丰富", "detailed", "complex", "rich"]
    const hasDetails = detailKeywords.some(keyword => prompt.includes(keyword))

    if (wordCount < 5 && !hasDetails) return 'low'
    if (wordCount > 15 || hasDetails) return 'high'
    return 'medium'
  }

  /**
   * 将复杂度字符串转换为数字
   */
  private convertComplexityToNumber(complexity: 'low' | 'medium' | 'high'): number {
    switch (complexity) {
      case 'low': return 3;
      case 'medium': return 6;
      case 'high': return 9;
      default: return 5;
    }
  }

  /**
   * 识别缺失元素
   */
  private identifyMissingElements(prompt: string): string[] {
    const missing = []
    
    const requiredElements = {
      character: ["外貌", "服装", "动作", "表情"],
      item: ["材质", "形状", "效果", "风格"],
      environment: ["时间", "氛围", "元素", "视角"]
    }

    const assetType = this.detectAssetType(prompt)
    const elements = requiredElements[assetType as keyof typeof requiredElements] || []

    for (const element of elements) {
      // 简化的检测逻辑
      if (!this.hasElement(prompt, element)) {
        missing.push(element)
      }
    }

    return missing
  }

  /**
   * 检查是否包含特定元素
   */
  private hasElement(prompt: string, element: string): boolean {
    const elementMap: Record<string, string[]> = {
      "外貌": ["头发", "眼睛", "皮肤", "脸", "hair", "eyes", "skin", "face"],
      "服装": ["衣服", "盔甲", "装备", "clothes", "armor", "equipment"],
      "动作": ["站立", "坐着", "行走", "standing", "sitting", "walking"],
      "表情": ["微笑", "严肃", "表情", "smile", "serious", "expression"],
      "材质": ["金属", "木头", "水晶", "metal", "wood", "crystal"],
      "形状": ["圆形", "方形", "长条", "round", "square", "long"],
      "效果": ["发光", "火焰", "冰霜", "glowing", "fire", "ice"],
      "时间": ["白天", "夜晚", "黎明", "day", "night", "dawn"],
      "氛围": ["神秘", "紧张", "宁静", "mysterious", "tense", "peaceful"],
      "元素": ["树木", "建筑", "山脉", "trees", "buildings", "mountains"],
      "视角": ["正面", "侧面", "俯视", "front", "side", "top"]
    }

    const keywords = elementMap[element] || []
    return keywords.some(keyword => prompt.toLowerCase().includes(keyword.toLowerCase()))
  }

  /**
   * 评估质量
   */
  private assessQuality(prompt: string): 'low' | 'medium' | 'high' {
    const qualityIndicators = {
      high: ["详细", "精细", "高质量", "8K", "超高清", "detailed", "high quality", "8K"],
      medium: ["清晰", "好", "不错", "clear", "good", "nice"],
      low: ["简单", "基础", "basic", "simple"]
    }

    for (const [level, indicators] of Object.entries(qualityIndicators)) {
      if (indicators.some(indicator => prompt.includes(indicator))) {
        return level as 'low' | 'medium' | 'high'
      }
    }

    return 'medium'
  }

  /**
   * 选择最佳模板
   */
  private selectBestTemplate(analysis: any): any {
    const { assetType, style } = analysis
    
    if (PROMPT_TEMPLATES[assetType as keyof typeof PROMPT_TEMPLATES]) {
      const assetTemplates = PROMPT_TEMPLATES[assetType as keyof typeof PROMPT_TEMPLATES]
      if (assetTemplates[style as keyof typeof assetTemplates]) {
        return assetTemplates[style as keyof typeof assetTemplates]
      }
    }

    return null
  }

  /**
   * 构建优化提示词
   */
  private buildOptimizedPrompt(userPrompt: string, analysis: any, template: any): string {
    let optimized = userPrompt

    // 1. 如果有模板，使用模板结构（但限制扩展）
    if (template) {
      const templateApplied = this.applyTemplate(userPrompt, template)
      // 限制模板扩展的长度，避免过度优化
      if (templateApplied.length <= userPrompt.length * 2) {
        optimized = templateApplied
      } else {
        console.log('⚠️ 模板扩展过长，使用原始提示词')
      }
    }

    // 2. 添加风格一致性关键词（限制数量）
    const styleKeywords = STYLE_CONSISTENCY[analysis.style as keyof typeof STYLE_CONSISTENCY] || []
    // 只添加前3个风格关键词，避免过度扩展
    const limitedStyleKeywords = styleKeywords.slice(0, 3)
    if (limitedStyleKeywords.length > 0) {
      optimized += `, ${limitedStyleKeywords.join(', ')}`
    }

    // 3. 添加质量关键词（限制数量）
    const qualityLevel = this.params.quality === 'ultra' ? 'high' : 
                        this.params.quality === 'high' ? 'high' : 
                        this.params.quality === 'medium' ? 'medium' : 'low'
    const qualityKeywords = QUALITY_KEYWORDS[qualityLevel as keyof typeof QUALITY_KEYWORDS] || []
    // 只添加前2个质量关键词
    const limitedQualityKeywords = qualityKeywords.slice(0, 2)
    if (limitedQualityKeywords.length > 0) {
      optimized += `, ${limitedQualityKeywords.join(', ')}`
    }

    // 4. 添加必要的技术参数（简化版）
    const essentialParams = this.addEssentialTechnicalParameters()
    if (essentialParams) {
      optimized += essentialParams
    }

    // 5. 检查最终长度，如果过长则截断
    if (optimized.length > 500) {
      console.log('⚠️ 提示词过长，进行截断')
      optimized = this.truncatePrompt(optimized, 500)
    }

    return optimized
  }

  /**
   * 应用模板
   */
  private applyTemplate(userPrompt: string, template: any): string {
    // 简化的模板应用逻辑
    // 在实际实现中，这里会更智能地匹配用户输入到模板组件
    let result = template.template

    // 从用户输入中提取信息填充模板
    for (const [component, options] of Object.entries(template.components)) {
      if (options && Array.isArray(options)) {
        // 检查用户输入是否包含相关关键词
        const matched = options.find((option: string) => 
          userPrompt.toLowerCase().includes(option.toLowerCase())
        )
        if (matched) {
          result = result.replace(`[${component}]`, matched)
        } else {
          // 如果没有匹配，使用默认值
          result = result.replace(`[${component}]`, options[0])
        }
      }
    }

    // 移除未填充的模板占位符
    result = result.replace(/\[[^\]]+\]/g, '')

    return result
  }

  /**
   * 添加必要的技术参数（简化版）
   */
  private addEssentialTechnicalParameters(): string {
    const params = []

    // 只添加最基本的技术参数
    params.push('game asset')

    // 根据质量级别添加分辨率
    if (this.params.quality === 'ultra' || this.params.quality === 'high') {
      params.push('high quality')
    }

    return params.length > 0 ? `, ${params.join(', ')}` : ''
  }

  /**
   * 截断过长的提示词
   */
  private truncatePrompt(prompt: string, maxLength: number): string {
    if (prompt.length <= maxLength) return prompt

    // 按逗号分割，保留最重要的部分
    const parts = prompt.split(',').map(part => part.trim()).filter(part => part)
    
    // 优先保留原始用户输入的部分（通常在前面）
    let truncated = ''
    let currentLength = 0
    
    for (const part of parts) {
      if (currentLength + part.length + 2 <= maxLength) {
        truncated += (truncated ? ', ' : '') + part
        currentLength += part.length + 2
      } else {
        break
      }
    }

    return truncated || parts[0] // 确保至少返回一部分
  }

  /**
   * 添加技术参数
   */
  private addTechnicalParameters(): string {
    const params = []

    // 分辨率
    if (this.params.quality === 'ultra' || this.params.quality === 'high') {
      params.push('8K resolution', 'ultra detailed')
    } else if (this.params.quality === 'medium') {
      params.push('4K resolution', 'high detail')
    }

    // 宽高比 - 使用默认值
    params.push('16:9 aspect ratio')

    // 游戏资产标识
    params.push('game asset', 'professional quality')

    return params.length > 0 ? `, ${params.join(', ')}` : ''
  }

  /**
   * 生成负面提示词
   */
  private generateNegativePrompt(): string {
    // 构建简化的参数对象，只包含负面提示词生成需要的字段
    const simplifiedParams = {
      prompt: this.params.prompt,
      assetType: this.params.assetType,
      style: this.params.style,
      negativePrompt: this.params.negativePrompt,
      detailLevel: 50,
      colorPalette: 'natural',
      lighting: 'normal',
      aspectRatio: '16:9',
      resolution: '1024x1024'
    }

    // 使用新的负面提示词质量控制
    const qualityControlledNegative = generateNegativePrompt(simplifiedParams)
    
    // 验证负面提示词质量
    const validation = validateNegativePrompt(qualityControlledNegative)
    
    // 如果质量不够，进行优化
    let finalNegative = qualityControlledNegative
    if (validation.quality === 'low' || validation.quality === 'medium') {
      finalNegative = optimizeNegativePrompt(qualityControlledNegative, simplifiedParams)
    }
    
    return finalNegative
  }

  /**
   * 计算质量评分
   */
  private calculateQualityScore(prompt: string): number {
    let score = 50 // 基础分数

    // 长度加分
    const wordCount = prompt.split(/\s+/).length
    if (wordCount > 10) score += 10
    if (wordCount > 20) score += 10

    // 关键词加分
    const highQualityKeywords = ['detailed', 'quality', 'professional', 'masterpiece', '8K']
    const foundKeywords = highQualityKeywords.filter(keyword => 
      prompt.toLowerCase().includes(keyword)
    )
    score += foundKeywords.length * 5

    // 结构加分
    if (prompt.includes('style')) score += 5
    if (prompt.includes('game asset')) score += 5
    if (prompt.includes('resolution')) score += 5

    return Math.min(score, 100)
  }

  /**
   * 生成改进建议
   */
  private generateSuggestions(analysis: any, qualityScore: number): string[] {
    const suggestions = []

    if (qualityScore < 70) {
      suggestions.push('建议添加更多细节描述以提高生成质量')
    }

    if (analysis.missingElements.length > 0) {
      suggestions.push(`建议补充以下元素: ${analysis.missingElements.join(', ')}`)
    }

    if (analysis.complexity === 'low') {
      suggestions.push('建议增加描述的复杂度以获得更丰富的结果')
    }

    if (this.params.quality === 'low') {
      suggestions.push('建议提高质量级别以获得更高质量的图像')
    }

    return suggestions
  }

  /**
   * 识别增强项
   */
  private identifyEnhancements(original: string, optimized: string): string[] {
    const enhancements = []

    if (optimized.includes('style') && !original.includes('style')) {
      enhancements.push('添加了风格一致性关键词')
    }

    if (optimized.includes('quality') && !original.includes('quality')) {
      enhancements.push('添加了质量增强关键词')
    }

    if (optimized.includes('game asset') && !original.includes('game asset')) {
      enhancements.push('添加了游戏资产标识')
    }

    if (optimized.includes('resolution') && !original.includes('resolution')) {
      enhancements.push('添加了分辨率参数')
    }

    return enhancements
  }

  /**
   * 应用风格一致性
   */
  private applyStyleConsistency(prompt: string, analysis: any): {
    prompt: string;
    styleProfile?: StyleProfile;
    characterProfile?: CharacterProfile;
  } | null {
    try {
      // 使用提供的风格配置文件或自动选择
      let styleProfile = this.params.styleProfile
      if (!styleProfile) {
        // 根据检测到的风格自动选择配置文件
        const styleName = analysis.style === 'fantasy' ? 'fantasy-realistic' :
                         analysis.style === 'sci-fi' ? 'scifi-cyberpunk' :
                         analysis.style === 'cartoon' ? 'cartoon-friendly' :
                         'pixel-retro'
        
        // 通过风格管理器设置活动配置文件
        const styleManager = consistencySystem.getStyleManager()
        const profileSet = styleManager.setActiveProfile(styleName)
        if (profileSet) {
          const activeProfile = styleManager.getActiveProfile()
          styleProfile = activeProfile || undefined
        }
      }

      // 使用提供的角色配置文件或创建默认配置
      let characterProfile = this.params.characterProfile
      if (!characterProfile && analysis.assetType === 'character' && this.params.characterName) {
        const characterManager = consistencySystem.getCharacterManager()
        characterProfile = characterManager.getCharacterProfile(this.params.characterName)
        if (!characterProfile) {
          // 创建新的角色配置文件
          characterProfile = {
            id: this.params.characterName,
            name: this.params.characterName,
            baseDescription: prompt,
            appearance: {
              hair: 'unknown',
              eyes: 'unknown',
              skin: 'unknown',
              build: 'unknown'
            },
            clothing: {
              primary: 'unknown',
              secondary: 'unknown',
              accessories: []
            },
            personality: [],
            poseStyle: [],
            expressionStyle: [],
            consistencyMarkers: []
          }
          characterManager.createCharacterProfile(
            characterProfile.id,
            characterProfile.name,
            characterProfile.baseDescription,
            characterProfile.appearance,
            characterProfile.clothing
          )
        }
      }

      // 应用一致性规则
      const consistencyResult = applyConsistency(
        prompt,
        characterProfile?.name,
        styleProfile?.name,
        'default'
      )

      return {
        prompt: consistencyResult.enhancedPrompt,
        styleProfile,
        characterProfile
      }
    } catch (error) {
      console.warn('风格一致性应用失败:', error)
      return null
    }
  }

  /**
   * 增强提示词具体性和相关性
   */
  private enhancePromptSpecificity(prompt: string, analysis: any): string {
    let enhancedPrompt = prompt

    // 根据素材类型添加具体性增强
    switch (analysis.assetType) {
      case 'character':
        enhancedPrompt = this.enhanceCharacterPrompt(enhancedPrompt, analysis)
        break
      case 'item':
        enhancedPrompt = this.enhanceItemPrompt(enhancedPrompt, analysis)
        break
      case 'environment':
        enhancedPrompt = this.enhanceEnvironmentPrompt(enhancedPrompt, analysis)
        break
      case 'ui':
        enhancedPrompt = this.enhanceUIPrompt(enhancedPrompt, analysis)
        break
    }

    // 添加通用具体性增强
    enhancedPrompt = this.addUniversalSpecificity(enhancedPrompt, analysis)

    return enhancedPrompt
  }

  /**
   * 增强角色提示词具体性
   */
  private enhanceCharacterPrompt(prompt: string, analysis: any): string {
    const specificityEnhancers = []

    // 添加外貌细节
    if (!prompt.includes('face') && !prompt.includes('eyes')) {
      specificityEnhancers.push('detailed face', 'expressive eyes')
    }

    // 添加服装细节
    if (!prompt.includes('clothing') && !prompt.includes('armor')) {
      specificityEnhancers.push('detailed clothing', 'intricate textures')
    }

    // 添加姿势和动作
    if (!prompt.includes('pose') && !prompt.includes('standing')) {
      specificityEnhancers.push('dynamic pose', 'natural stance')
    }

    // 添加表情
    if (!prompt.includes('expression') && !prompt.includes('emotion')) {
      specificityEnhancers.push('determined expression', 'focused gaze')
    }

    return specificityEnhancers.length > 0 
      ? `${prompt}, ${specificityEnhancers.join(', ')}`
      : prompt
  }

  /**
   * 增强道具提示词具体性
   */
  private enhanceItemPrompt(prompt: string, analysis: any): string {
    const specificityEnhancers = []

    // 添加材质细节
    if (!prompt.includes('material') && !prompt.includes('texture')) {
      specificityEnhancers.push('detailed material texture', 'realistic surface')
    }

    // 添加工艺细节
    if (!prompt.includes('craftsmanship') && !prompt.includes('detailed')) {
      specificityEnhancers.push('master craftsmanship', 'intricate details')
    }

    // 添加光照效果
    if (!prompt.includes('lighting') && !prompt.includes('glow')) {
      specificityEnhancers.push('proper lighting', 'realistic shadows')
    }

    return specificityEnhancers.length > 0 
      ? `${prompt}, ${specificityEnhancers.join(', ')}`
      : prompt
  }

  /**
   * 增强环境提示词具体性
   */
  private enhanceEnvironmentPrompt(prompt: string, analysis: any): string {
    const specificityEnhancers = []

    // 添加深度感
    if (!prompt.includes('depth') && !prompt.includes('perspective')) {
      specificityEnhancers.push('depth of field', 'atmospheric perspective')
    }

    // 添加环境细节
    if (!prompt.includes('detailed') && !prompt.includes('rich')) {
      specificityEnhancers.push('rich environment', 'detailed background')
    }

    // 添加氛围
    if (!prompt.includes('atmosphere') && !prompt.includes('mood')) {
      specificityEnhancers.push('immersive atmosphere', 'captivating mood')
    }

    return specificityEnhancers.length > 0 
      ? `${prompt}, ${specificityEnhancers.join(', ')}`
      : prompt
  }

  /**
   * 增强UI提示词具体性
   */
  private enhanceUIPrompt(prompt: string, analysis: any): string {
    const specificityEnhancers = []

    // 添加UI设计原则
    if (!prompt.includes('clean') && !prompt.includes('clear')) {
      specificityEnhancers.push('clean design', 'clear visual hierarchy')
    }

    // 添加可用性特征
    if (!prompt.includes('intuitive') && !prompt.includes('user-friendly')) {
      specificityEnhancers.push('intuitive design', 'user-friendly interface')
    }

    // 添加现代UI特征
    if (!prompt.includes('modern') && !prompt.includes('contemporary')) {
      specificityEnhancers.push('modern UI design', 'contemporary style')
    }

    return specificityEnhancers.length > 0 
      ? `${prompt}, ${specificityEnhancers.join(', ')}`
      : prompt
  }

  /**
   * 添加通用具体性增强
   */
  private addUniversalSpecificity(prompt: string, analysis: any): string {
    const universalEnhancers = []

    // 添加质量关键词
    if (!prompt.includes('high quality') && !prompt.includes('detailed')) {
      universalEnhancers.push('highly detailed', 'professional quality')
    }

    // 添加技术规格
    if (!prompt.includes('8k') && !prompt.includes('resolution')) {
      universalEnhancers.push('8k resolution', 'sharp details')
    }

    // 添加艺术性
    if (!prompt.includes('artistic') && !prompt.includes('creative')) {
      universalEnhancers.push('artistic composition', 'creative design')
    }

    // 添加游戏资产标识
    if (!prompt.includes('game asset')) {
      universalEnhancers.push('game ready asset', 'optimized for gaming')
    }

    return universalEnhancers.length > 0 
      ? `${prompt}, ${universalEnhancers.join(', ')}`
      : prompt
  }
}