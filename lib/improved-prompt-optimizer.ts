/**
 * 改进的智能提示词优化器
 * 解决过度优化和一致性控制问题
 */

import { AssetGenerationParams } from '@/types'

export interface OptimizationResult {
  optimizedPrompt: string
  negativePrompt: string
  qualityScore: number
  suggestions: string[]
  enhancements: string[]
}

export interface PromptAnalysis {
  assetType: string
  style: string
  complexity: 'low' | 'medium' | 'high'
  missingElements: string[]
  qualityIndicators: string[]
}

export class ImprovedPromptOptimizer {
  private params: AssetGenerationParams

  constructor(params: AssetGenerationParams) {
    this.params = params
  }

  /**
   * 优化提示词 - 改进版本
   */
  optimizePrompt(userPrompt: string): OptimizationResult {
    // 1. 分析用户输入
    const analysis = this.analyzeUserInput(userPrompt)

    // 2. 选择最佳模板（如果适用）
    const template = this.selectBestTemplate(analysis)

    // 3. 构建优化提示词（改进版本）
    const optimizedPrompt = this.buildOptimizedPromptImproved(userPrompt, analysis, template)

    // 4. 生成负面提示词
    const negativePrompt = this.generateNegativePromptImproved()

    // 5. 计算质量评分
    const qualityScore = this.calculateQualityScoreImproved(optimizedPrompt, analysis)

    // 6. 生成改进建议
    const suggestions = this.generateSuggestionsImproved(analysis, qualityScore)

    // 7. 识别增强项
    const enhancements = this.identifyEnhancementsImproved(userPrompt, optimizedPrompt)

    return {
      optimizedPrompt,
      negativePrompt,
      qualityScore,
      suggestions,
      enhancements
    }
  }

  /**
   * 分析用户输入
   */
  private analyzeUserInput(prompt: string): PromptAnalysis {
    const analysis: PromptAnalysis = {
      assetType: this.detectAssetType(prompt),
      style: this.detectStyle(prompt),
      complexity: this.assessComplexity(prompt),
      missingElements: [],
      qualityIndicators: []
    }

    // 检测缺失元素
    analysis.missingElements = this.detectMissingElements(prompt, analysis)

    // 检测质量指标
    analysis.qualityIndicators = this.detectQualityIndicators(prompt)

    return analysis
  }

  /**
   * 检测素材类型
   */
  private detectAssetType(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase()
    
    if (lowerPrompt.includes('角色') || lowerPrompt.includes('人物') || 
        lowerPrompt.includes('character') || lowerPrompt.includes('hero') ||
        lowerPrompt.includes('精灵') || lowerPrompt.includes('法师') ||
        lowerPrompt.includes('机器人') || lowerPrompt.includes('怪物')) {
      return 'character'
    }
    
    if (lowerPrompt.includes('武器') || lowerPrompt.includes('剑') || 
        lowerPrompt.includes('武器') || lowerPrompt.includes('sword') ||
        lowerPrompt.includes('宝箱') || lowerPrompt.includes('道具') ||
        lowerPrompt.includes('item') || lowerPrompt.includes('weapon')) {
      return 'item'
    }
    
    if (lowerPrompt.includes('环境') || lowerPrompt.includes('背景') || 
        lowerPrompt.includes('场景') || lowerPrompt.includes('environment') ||
        lowerPrompt.includes('城市') || lowerPrompt.includes('森林') ||
        lowerPrompt.includes('landscape') || lowerPrompt.includes('background')) {
      return 'environment'
    }
    
    return 'general'
  }

  /**
   * 检测风格
   */
  private detectStyle(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase()
    
    if (lowerPrompt.includes('奇幻') || lowerPrompt.includes('魔法') || 
        lowerPrompt.includes('fantasy') || lowerPrompt.includes('magical')) {
      return 'fantasy'
    }
    
    if (lowerPrompt.includes('科幻') || lowerPrompt.includes('未来') || 
        lowerPrompt.includes('scifi') || lowerPrompt.includes('futuristic')) {
      return 'scifi'
    }
    
    if (lowerPrompt.includes('卡通') || lowerPrompt.includes('可爱') || 
        lowerPrompt.includes('cartoon') || lowerPrompt.includes('cute')) {
      return 'cartoon'
    }
    
    if (lowerPrompt.includes('像素') || lowerPrompt.includes('复古') || 
        lowerPrompt.includes('pixel') || lowerPrompt.includes('retro')) {
      return 'pixel'
    }
    
    return 'realistic'
  }

  /**
   * 评估复杂度
   */
  private assessComplexity(prompt: string): 'low' | 'medium' | 'high' {
    const wordCount = prompt.split(/\s+/).length
    const descriptiveWords = ['详细的', '精致的', '复杂的', '发光的', '附魔的', 
                             'detailed', 'complex', 'glowing', 'enchanted', 'ornate']
    
    let descriptiveCount = 0
    for (const word of descriptiveWords) {
      if (prompt.toLowerCase().includes(word)) {
        descriptiveCount++
      }
    }
    
    if (wordCount <= 3 && descriptiveCount === 0) return 'low'
    if (wordCount <= 6 && descriptiveCount <= 2) return 'medium'
    return 'high'
  }

  /**
   * 检测缺失元素
   */
  private detectMissingElements(prompt: string, analysis: PromptAnalysis): string[] {
    const missing = []
    
    // 基于素材类型检测缺失元素
    if (analysis.assetType === 'character') {
      if (!prompt.toLowerCase().includes('姿势') && !prompt.toLowerCase().includes('pose')) {
        missing.push('pose description')
      }
      if (!prompt.toLowerCase().includes('表情') && !prompt.toLowerCase().includes('expression')) {
        missing.push('facial expression')
      }
    }
    
    if (analysis.assetType === 'item') {
      if (!prompt.toLowerCase().includes('材质') && !prompt.toLowerCase().includes('material')) {
        missing.push('material description')
      }
    }
    
    if (analysis.assetType === 'environment') {
      if (!prompt.toLowerCase().includes('时间') && !prompt.toLowerCase().includes('time')) {
        missing.push('time of day')
      }
      if (!prompt.toLowerCase().includes('天气') && !prompt.toLowerCase().includes('weather')) {
        missing.push('weather conditions')
      }
    }
    
    return missing
  }

  /**
   * 检测质量指标
   */
  private detectQualityIndicators(prompt: string): string[] {
    const indicators = []
    const qualityWords = ['高质量', '精致', '详细', '4k', '8k', '高清',
                         'high quality', 'detailed', '4k', '8k', 'hd']
    
    for (const word of qualityWords) {
      if (prompt.toLowerCase().includes(word)) {
        indicators.push(word)
      }
    }
    
    return indicators
  }

  /**
   * 选择最佳模板
   */
  private selectBestTemplate(analysis: PromptAnalysis): any {
    // 简化模板选择逻辑
    // 在实际实现中，这里会有更复杂的模板匹配
    return null
  }

  /**
   * 构建优化提示词 - 改进版本
   */
  private buildOptimizedPromptImproved(userPrompt: string, analysis: PromptAnalysis, template: any): string {
    let optimized = userPrompt
    const originalLength = userPrompt.length

    // 1. 如果有模板，使用模板结构
    if (template) {
      optimized = this.applyTemplate(userPrompt, template)
    }

    // 2. 智能添加风格关键词（限制数量）
    const styleKeywords = this.getLimitedStyleKeywords(analysis.style)
    if (styleKeywords.length > 0) {
      optimized += `, ${styleKeywords.join(', ')}`
    }

    // 3. 智能添加质量关键词（基于用户设置和当前长度）
    const qualityKeywords = this.getLimitedQualityKeywords(analysis, optimized.length)
    if (qualityKeywords.length > 0) {
      optimized += `, ${qualityKeywords.join(', ')}`
    }

    // 4. 添加必要的技术参数（最小化）
    const technicalParams = this.getMinimalTechnicalParameters()
    if (technicalParams.length > 0) {
      optimized += `, ${technicalParams.join(', ')}`
    }

    // 5. 检查是否过度扩展
    if (optimized.length > originalLength * 2.5) {
      // 如果扩展过多，回退到保守版本
      optimized = this.buildConservativePrompt(userPrompt, analysis)
    }

    return optimized
  }

  /**
   * 获取限制的风格关键词
   */
  private getLimitedStyleKeywords(style: string): string[] {
    const styleMap: Record<string, string[]> = {
      'fantasy': ['fantasy style'],
      'scifi': ['sci-fi style'],
      'cartoon': ['cartoon style'],
      'pixel': ['pixel art style'],
      'realistic': ['realistic style']
    }

    return styleMap[style] || []
  }

  /**
   * 获取限制的质量关键词
   */
  private getLimitedQualityKeywords(analysis: PromptAnalysis, currentLength: number): string[] {
    const keywords = []

    // 基于用户设置的质量级别
    if (this.params.quality === 'high') {
      keywords.push('high quality')
    } else if (this.params.quality === 'medium') {
      keywords.push('good quality')
    }

    // 基于复杂度调整
    if (analysis.complexity === 'low' && keywords.length < 2) {
      keywords.push('detailed')
    }

    // 限制关键词数量
    return keywords.slice(0, 2)
  }

  /**
   * 获取最小技术参数
   */
  private getMinimalTechnicalParameters(): string[] {
    const params = []

    // 只添加最必要的技术参数
    if (this.params.assetType === 'character' || this.params.assetType === 'item') {
      params.push('game asset')
    }

    return params
  }

  /**
   * 构建保守提示词
   */
  private buildConservativePrompt(userPrompt: string, analysis: PromptAnalysis): string {
    let optimized = userPrompt

    // 只添加最必要的元素
    const styleKeyword = this.getLimitedStyleKeywords(analysis.style)[0]
    if (styleKeyword) {
      optimized += `, ${styleKeyword}`
    }

    if (this.params.quality === 'high') {
      optimized += ', high quality'
    }

    return optimized
  }

  /**
   * 应用模板
   */
  private applyTemplate(userPrompt: string, template: any): string {
    // 简化的模板应用逻辑
    return userPrompt
  }

  /**
   * 生成负面提示词 - 改进版本
   */
  private generateNegativePromptImproved(): string {
    // 基于素材类型和风格生成精简的负面提示词
    const baseNegative = ['blurry', 'low quality', 'distorted']
    const assetSpecific = this.getAssetSpecificNegative()
    const styleSpecific = this.getStyleSpecificNegative()

    const allNegative = [...baseNegative, ...assetSpecific, ...styleSpecific]
    
    // 限制负面提示词长度
    return allNegative.slice(0, 8).join(', ')
  }

  /**
   * 获取素材特定的负面提示词
   */
  private getAssetSpecificNegative(): string[] {
    switch (this.params.assetType) {
      case 'character':
        return ['bad anatomy', 'deformed limbs']
      case 'item':
        return ['broken', 'damaged']
      case 'environment':
        return ['empty', 'boring']
      default:
        return []
    }
  }

  /**
   * 获取风格特定的负面提示词
   */
  private getStyleSpecificNegative(): string[] {
    switch (this.params.style) {
      case 'cartoon':
        return ['realistic', 'photorealistic']
      case 'realistic':
        return ['cartoon', 'anime']
      case 'pixel':
        return ['blurry', 'anti-aliased']
      default:
        return []
    }
  }

  /**
   * 计算质量评分 - 改进版本
   */
  private calculateQualityScoreImproved(prompt: string, analysis: PromptAnalysis): number {
    let score = 50 // 基础分数

    // 原始提示词质量
    if (analysis.complexity === 'high') score += 15
    if (analysis.complexity === 'medium') score += 10
    if (analysis.qualityIndicators.length > 0) score += analysis.qualityIndicators.length * 3

    // 优化后质量（适度加分）
    const wordCount = prompt.split(/\s+/).length
    if (wordCount > 8 && wordCount < 20) score += 10 // 理想长度范围
    if (wordCount >= 20) score -= 5 // 过长扣分

    // 风格一致性
    if (prompt.toLowerCase().includes(analysis.style.toLowerCase())) score += 10

    // 素材类型一致性
    if (prompt.toLowerCase().includes(analysis.assetType.toLowerCase())) score += 5

    // 过度扩展惩罚
    const expansionRatio = prompt.length / this.params.prompt.length
    if (expansionRatio > 2.5) score -= 15
    if (expansionRatio > 2.0) score -= 10

    return Math.max(0, Math.min(100, score))
  }

  /**
   * 生成改进建议 - 改进版本
   */
  private generateSuggestionsImproved(analysis: PromptAnalysis, qualityScore: number): string[] {
    const suggestions = []

    if (qualityScore < 70) {
      suggestions.push('建议添加更多细节描述以提高生成质量')
    }

    if (analysis.missingElements.length > 0 && analysis.missingElements.length <= 2) {
      suggestions.push(`建议补充: ${analysis.missingElements.slice(0, 2).join(', ')}`)
    }

    if (analysis.complexity === 'low') {
      suggestions.push('建议增加描述的复杂度以获得更丰富的结果')
    }

    if (this.params.quality === 'low') {
      suggestions.push('建议提高质量级别以获得更高质量的图像')
    }

    // 新增：避免过度优化的建议
    const expansionRatio = this.params.prompt.length / this.params.prompt.length
    if (expansionRatio > 2.0) {
      suggestions.push('当前提示词较长，建议简化以保持生成精度')
    }

    return suggestions
  }

  /**
   * 识别增强项 - 改进版本
   */
  private identifyEnhancementsImproved(original: string, optimized: string): string[] {
    const enhancements = []

    // 检查添加的关键词类型
    if (optimized.includes('style') && !original.includes('style')) {
      enhancements.push('添加了风格一致性关键词')
    }

    if (optimized.includes('quality') && !original.includes('quality')) {
      enhancements.push('添加了质量增强关键词')
    }

    if (optimized.includes('game asset') && !original.includes('game asset')) {
      enhancements.push('添加了游戏资产标识')
    }

    // 新增：检查是否保持简洁
    const expansionRatio = optimized.length / original.length
    if (expansionRatio <= 1.5) {
      enhancements.push('保持了提示词的简洁性')
    }

    return enhancements
  }
}

// 便捷函数
export function optimizePromptImproved(userPrompt: string, params: AssetGenerationParams): OptimizationResult {
  const optimizer = new ImprovedPromptOptimizer(params)
  return optimizer.optimizePrompt(userPrompt)
}