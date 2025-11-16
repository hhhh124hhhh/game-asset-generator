/**
 * 游戏专用提示词优化器
 * 专注于为游戏素材生成添加游戏相关的提示词，降低用户负担
 */

export interface GameOptimizationResult {
  optimizedPrompt: string
  negativePrompt: string
  addedGameElements: string[]
  processingTime: number
}

export class GamePromptOptimizer {
  private assetType: string
  private style: string

  constructor(params: { assetType?: string; style?: string }) {
    this.assetType = params.assetType || 'character'
    this.style = params.style || 'fantasy'
  }

  /**
   * 游戏优化 - 核心功能：添加游戏相关提示词
   */
  async optimizeForGame(prompt: string): Promise<GameOptimizationResult> {
    const startTime = Date.now()
    
    // 基础清理
    let cleanedPrompt = prompt.trim()
    
    // 添加游戏相关元素
    const gameElements = this.addGameElements(cleanedPrompt)
    
    // 构建最终提示词
    let optimizedPrompt = this.buildOptimizedPrompt(cleanedPrompt, gameElements)
    
    // 生成游戏专用负面提示词
    const negativePrompt = this.generateGameNegativePrompt()
    
    const processingTime = Date.now() - startTime
    
    return {
      optimizedPrompt,
      negativePrompt,
      addedGameElements: gameElements,
      processingTime
    }
  }

  /**
   * 添加游戏相关元素
   */
  private addGameElements(prompt: string): string[] {
    const elements: string[] = []
    
    // 根据素材类型添加游戏元素
    switch (this.assetType) {
      case 'character':
        elements.push(...this.getCharacterGameElements())
        break
      case 'item':
        elements.push(...this.getItemGameElements())
        break
      case 'environment':
        elements.push(...this.getEnvironmentGameElements())
        break
      case 'ui':
        elements.push(...this.getUIElements())
        break
      default:
        elements.push(...this.getDefaultGameElements())
    }
    
    // 根据风格添加元素
    elements.push(...this.getStyleElements())
    
    return elements.filter(el => !prompt.toLowerCase().includes(el.toLowerCase()))
  }

  /**
   * 角色游戏元素
   */
  private getCharacterGameElements(): string[] {
    return [
      'game character design',
      'concept art',
      'digital painting',
      'character sheet',
      'game ready'
    ]
  }

  /**
   * 物品游戏元素
   */
  private getItemGameElements(): string[] {
    return [
      'game item',
      'inventory icon',
      'game asset',
      'pixel perfect',
      'transparent background'
    ]
  }

  /**
   * 环境游戏元素
   */
  private getEnvironmentGameElements(): string[] {
    return [
      'game environment',
      'level design',
      'background art',
      'game scene',
      'atmospheric'
    ]
  }

  /**
   * UI元素
   */
  private getUIElements(): string[] {
    return [
      'game UI',
      'interface design',
      'button design',
      'icon design',
      'user interface'
    ]
  }

  /**
   * 默认游戏元素
   */
  private getDefaultGameElements(): string[] {
    return [
      'game asset',
      'concept art',
      'digital illustration'
    ]
  }

  /**
   * 风格元素
   */
  private getStyleElements(): string[] {
    const styleMap: Record<string, string[]> = {
      fantasy: ['fantasy art', 'magical', 'mythical'],
      scifi: ['sci-fi art', 'futuristic', 'technology'],
      realistic: ['realistic', 'detailed', 'photorealistic'],
      pixel: ['pixel art', '8-bit', '16-bit', 'retro gaming'],
      cartoon: ['cartoon style', 'stylized', 'colorful'],
      anime: ['anime style', 'manga', 'Japanese art style']
    }
    
    return styleMap[this.style] || styleMap['fantasy']
  }

  /**
   * 构建优化后的提示词
   */
  private buildOptimizedPrompt(originalPrompt: string, gameElements: string[]): string {
    if (gameElements.length === 0) {
      return originalPrompt
    }
    
    // 简单拼接：原始提示词 + 游戏元素
    const elements = gameElements.join(', ')
    return `${originalPrompt}, ${elements}`
  }

  /**
   * 生成游戏专用负面提示词
   */
  private generateGameNegativePrompt(): string {
    return 'blurry, low quality, distorted, bad anatomy, watermark, text, signature, ugly, deformed'
  }

  /**
   * 快速优化 - 一键优化
   */
  static async quickOptimize(prompt: string, params: { assetType?: string; style?: string }): Promise<GameOptimizationResult> {
    const optimizer = new GamePromptOptimizer(params)
    return await optimizer.optimizeForGame(prompt)
  }
}