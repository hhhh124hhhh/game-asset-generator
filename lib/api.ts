import { AssetGenerationParams, ApiError } from '@/types'
import { translateForAI, containsChinese } from './translate'
import { apiServiceManager, ApiServiceType } from '@/lib/api-service-manager'
import { generateWithVolcengine } from './volcengine'
import { optimizePrompt } from './intelligent-prompt-optimizer'

const POLLINATIONS_API_BASE = 'https://pollinations.ai/p'

/**
 * 构建Pollinations.ai API URL
 * @param prompt 图像生成提示词
 * @param params 生成参数
 * @returns 完整的API URL
 */
export function buildPollinationsUrl(prompt: string, params: Partial<AssetGenerationParams>): string {
  // 编码提示词
  const encodedPrompt = encodeURIComponent(prompt)
  let url = `${POLLINATIONS_API_BASE}/${encodedPrompt}`
  
  // 构建查询参数
  const queryParams = new URLSearchParams()
  
  // 解析分辨率
  if (params.resolution) {
    const [width, height] = params.resolution.split('x')
    queryParams.append('width', width)
    queryParams.append('height', height)
  }
  
  // 模型选择
  queryParams.append('model', 'flux')
  
  // 添加种子以确保可重现性
  const seed = Date.now().toString()
  queryParams.append('seed', seed)
  
  // 添加透明背景参数（如果需要）
  if (params.assetType === 'ui' || params.assetType === 'item') {
    queryParams.append('model', 'gptimage')
    queryParams.append('transparent', 'true')
  }
  
  // 构建完整URL
  const queryString = queryParams.toString()
  if (queryString) {
    url += `?${queryString}`
  }
  
  console.log('构建的API URL:', url)
  return url
}

// Pollinations API (通过后端代理)
async function generateWithPollinations(params: AssetGenerationParams): Promise<string> {
  try {
    // 构建完整的提示词（现在是异步的）
    const fullPrompt = await buildFullPrompt(params)
    
    console.log('生成提示词:', fullPrompt)
    
    // 解析分辨率参数
    let width = 768, height = 768
    if (params.resolution) {
      const parts = params.resolution.split('x')
      width = parseInt(parts[0]) || 768
      height = parseInt(parts[1]) || 768
    }
    
    // 通过后端代理调用Pollinations API
    const response = await fetch('/api/generate/pollinations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        width: width,
        height: height,
        model: 'flux',
        seed: Date.now().toString(),
        // 添加质量控制参数
        quality: 'high',
        enhance: true,
        // 减少抽象性，增加具体性参数
        style: 'realistic',
        // 添加负向提示词避免抽象效果
        negative_prompt: 'abstract, blurry, low quality, distorted, surreal, unrealistic, painting, cartoon',
        // 调整生成参数以获得更具体的结果
        cfg_scale: 7.5,
        steps: 30
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Pollinations API error: ${response.status}`)
    }
    
    // 检查响应类型
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.startsWith('image/')) {
      throw new Error(`响应不是图像格式: ${contentType}`)
    }
    
    // 获取图像数据并创建URL
    const imageBlob = await response.blob()
    const imageUrl = URL.createObjectURL(imageBlob)
    
    console.log('✅ Pollinations图像生成成功! URL:', imageUrl)
    
    return imageUrl
  } catch (error) {
    console.error('❌ Pollinations生成图像时出错:', error)
    
    // 尝试使用服务降级策略
    try {
      console.log('Pollinations失败，尝试切换到其他服务...')
      const fallbackService = await apiServiceManager.switchToAvailableImageService()
      
      if (fallbackService !== 'pollinations') {
        console.log(`自动切换到 ${fallbackService} 服务`)
        
        // 根据降级服务调用相应的生成函数
        switch (fallbackService) {
          case 'volcengine':
            return await generateWithVolcengine(params)
          case 'aliyun':
            return await generateWithAliyun(params)
          default:
            throw error
        }
      }
    } catch (fallbackError) {
      console.error('服务降级也失败:', fallbackError)
    }
    
    // 提供更详细的错误信息
    if (error instanceof Error) {
      if (error.message.includes('超时')) {
        throw new Error('Pollinations API请求超时，请检查网络连接或尝试其他服务')
      } else if (error.message.includes('网络不可达')) {
        throw new Error('Pollinations服务网络不可达，建议使用VPN或切换到国内服务')
      } else {
        throw new Error(`Pollinations服务连接失败: ${error.message}`)
      }
    } else {
      throw new Error('Pollinations服务连接失败')
    }
  }
}

// 通义万相 API (国内服务)
async function generateWithAliyun(params: AssetGenerationParams): Promise<string> {
  try {
    // 构建完整的提示词
    const fullPrompt = await buildFullPrompt(params)
    
    console.log('使用通义万相生成图片:', fullPrompt)
    
    const response = await fetch('/api/generate/aliyun', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        width: params.resolution ? parseInt(params.resolution.split('x')[0]) : 768,
        height: params.resolution ? parseInt(params.resolution.split('x')[1]) : 768,
        seed: Date.now().toString()
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `通义万相API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (!data.success || !data.imageUrl) {
      throw new Error(data.error || '图片生成失败')
    }
    
    console.log('✅ 通义万相图像生成成功! URL:', data.imageUrl)
    return data.imageUrl
  } catch (error) {
    console.error('❌ 通义万相生成图像时出错:', error)
    throw error
  }
}

/**
 * 生成游戏素材图像
 * @param params 生成参数
 * @returns Promise resolving to image URL
 */
export async function generateGameAsset(params: AssetGenerationParams): Promise<string> {
  try {
    const config = apiServiceManager.getConfig()
    const selectedService = config.imageService
    
    console.log(`使用 ${selectedService} 服务生成图片`)
    
    switch (selectedService) {
      case 'aliyun':
        return await generateWithAliyun(params)
      
      case 'volcengine':
        return await generateWithVolcengine(params)
      
      case 'pollinations':
      default:
        return await generateWithPollinations(params)
    }
  } catch (error) {
    console.error('❌ 生成游戏素材失败:', error)
    throw error
  }
}

/**
 * 以图生图功能
 * @param params 生成参数，包含参考图像
 * @returns Promise resolving to image URL
 */
export async function generateImageFromReference(params: AssetGenerationParams & {
  referenceImage: string
  img2imgStrength?: number
  controlNetType?: string
  generationMode?: 'text2img' | 'img2img'
}): Promise<string> {
  try {
    const config = apiServiceManager.getConfig()
    const selectedService = config.imageService
    
    console.log(`使用 ${selectedService} 服务进行以图生图`)
    
    // 构建完整的提示词
    const fullPrompt = await buildFullPrompt(params)
    
    // 解析分辨率参数
    let width = 768, height = 768
    if (params.resolution) {
      const parts = params.resolution.split('x')
      width = parseInt(parts[0]) || 768
      height = parseInt(parts[1]) || 768
    }
    
    // 根据服务类型调用相应的以图生图API
    switch (selectedService) {
      case 'pollinations':
        return await generateImg2ImgWithPollinations({
          prompt: fullPrompt,
          referenceImage: params.referenceImage,
          width,
          height,
          strength: params.img2imgStrength || 0.7,
          controlNetType: params.controlNetType || 'canny',
          negativePrompt: params.negativePrompt
        })
      
      case 'aliyun':
        return await generateImg2ImgWithAliyun({
          prompt: fullPrompt,
          referenceImage: params.referenceImage,
          width,
          height,
          strength: params.img2imgStrength || 0.7,
          negativePrompt: params.negativePrompt
        })
      
      case 'volcengine':
        return await generateImg2ImgWithVolcengine({
          prompt: fullPrompt,
          referenceImage: params.referenceImage,
          width,
          height,
          strength: params.img2imgStrength || 0.7,
          negativePrompt: params.negativePrompt
        })
      
      default:
        throw new Error(`不支持以图生图的服务: ${selectedService}`)
    }
  } catch (error) {
    console.error('❌ 以图生图失败:', error)
    throw error
  }
}

/**
 * Pollinations以图生图实现
 */
async function generateImg2ImgWithPollinations(params: {
  prompt: string
  referenceImage: string
  width: number
  height: number
  strength?: number
  controlNetType?: string
  negativePrompt?: string
}): Promise<string> {
  try {
    // 构建Pollinations以图生图URL
    const encodedPrompt = encodeURIComponent(params.prompt)
    let url = `${POLLINATIONS_API_BASE}/${encodedPrompt}`
    
    const queryParams = new URLSearchParams()
    queryParams.append('width', params.width.toString())
    queryParams.append('height', params.height.toString())
    queryParams.append('model', 'kontext') // 使用支持img2img的模型
    queryParams.append('image', params.referenceImage)
    queryParams.append('strength', (params.strength || 0.7).toString())
    
    if (params.negativePrompt) {
      queryParams.append('negative_prompt', encodeURIComponent(params.negativePrompt))
    }
    
    if (params.controlNetType) {
      queryParams.append('controlnet', params.controlNetType)
    }
    
    url += `?${queryParams.toString()}`
    
    console.log('Pollinations以图生图URL:', url)
    
    // 通过后端代理调用
    const response = await fetch('/api/generate/pollinations-img2img', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        width: params.width,
        height: params.height
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Pollinations img2img API error: ${response.status}`)
    }
    
    const imageBlob = await response.blob()
    const imageUrl = URL.createObjectURL(imageBlob)
    
    console.log('✅ Pollinations以图生图成功! URL:', imageUrl)
    return imageUrl
  } catch (error) {
    console.error('❌ Pollinations以图生图失败:', error)
    throw error
  }
}

/**
 * 通义万相以图生图实现
 */
async function generateImg2ImgWithAliyun(params: {
  prompt: string
  referenceImage: string
  width: number
  height: number
  strength?: number
  negativePrompt?: string
}): Promise<string> {
  try {
    const response = await fetch('/api/generate/aliyun-img2img', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: params.prompt,
        referenceImage: params.referenceImage,
        width: params.width,
        height: params.height,
        strength: params.strength || 0.7,
        negativePrompt: params.negativePrompt
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `通义万相img2img API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (!data.success || !data.imageUrl) {
      throw new Error(data.error || '以图生图失败')
    }
    
    console.log('✅ 通义万相以图生图成功! URL:', data.imageUrl)
    return data.imageUrl
  } catch (error) {
    console.error('❌ 通义万相以图生图失败:', error)
    throw error
  }
}

/**
 * 火山引擎以图生图实现
 */
async function generateImg2ImgWithVolcengine(params: {
  prompt: string
  referenceImage: string
  width: number
  height: number
  strength?: number
  negativePrompt?: string
}): Promise<string> {
  try {
    const response = await fetch('/api/generate/volcengine-img2img', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: params.prompt,
        referenceImage: params.referenceImage,
        width: params.width,
        height: params.height,
        strength: params.strength || 0.7,
        negativePrompt: params.negativePrompt
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `火山引擎img2img API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (!data.success || !data.imageUrl) {
      throw new Error(data.error || '以图生图失败')
    }
    
    console.log('✅ 火山引擎以图生图成功! URL:', data.imageUrl)
    return data.imageUrl
  } catch (error) {
    console.error('❌ 火山引擎以图生图失败:', error)
    throw error
  }
}

/**
 * 构建完整的提示词
 * @param params 生成参数
 * @returns 完整的提示词字符串
 */
async function buildFullPrompt(params: AssetGenerationParams): Promise<string> {
  const { assetType, style, detailLevel, colorPalette, lighting, prompt, autoTranslate, negativePrompt } = params
  
  // 1. 首先使用智能提示词优化器
  console.log('🧠 使用智能提示词优化器...')
  const optimizedResult = optimizePrompt(prompt, {
    prompt,
    assetType,
    style,
    quality: detailLevel >= 80 ? 'ultra' : detailLevel >= 60 ? 'high' : detailLevel >= 40 ? 'medium' : 'low',
    negativePrompt,
    detailLevel,
    colorPalette,
    lighting,
    aspectRatio: '16:9',
    resolution: '1024x1024'
  })
  
  console.log('✨ 智能优化结果:')
  console.log('- 优化后提示词:', optimizedResult.optimizedPrompt)
  console.log('- 质量评分:', optimizedResult.qualityScore)
  console.log('- 负面提示词:', optimizedResult.negativePrompt)
  
  // 2. 预处理优化后的提示词
  const processedPrompt = preprocessUserPrompt(optimizedResult.optimizedPrompt)
  
  // 3. 检查是否需要翻译（仅在autoTranslate为true时）
  let finalPrompt = processedPrompt
  let enhancementWords: string[] = []
  
  if (autoTranslate !== false && containsChinese(processedPrompt)) {
    console.log('🌐 检测到中文提示词，正在翻译...')
    const translationResult = await translateForAI(processedPrompt)
    if (translationResult.success) {
      finalPrompt = translationResult.translatedText
      console.log('✅ 翻译完成:', finalPrompt)
      if (translationResult.enhancement.length > 0) {
        enhancementWords = translationResult.enhancement
        console.log('🚀 添加AI优化词:', translationResult.enhancement.join(', '))
      }
    } else {
      console.warn('⚠️ 翻译失败，使用原文:', translationResult.error)
    }
  } else if (autoTranslate === false && containsChinese(processedPrompt)) {
    console.log('🔇 翻译已关闭，使用中文提示词')
  }
  
  // 4. 构建结构化提示词
  const structuredPrompt = buildStructuredPrompt(finalPrompt, params)
  
  // 5. 合并负面提示词（用户提供的 + 智能优化的）
  const allNegativePrompts = [
    ...(negativePrompt ? negativePrompt.split(',').map(p => p.trim()) : []),
    ...optimizedResult.negativePrompt.split(',').map(p => p.trim())
  ].filter(Boolean)
  
  // 6. 添加质量增强词
  let resultPrompt = structuredPrompt
  if (enhancementWords.length > 0) {
    resultPrompt += `, ${enhancementWords.join(', ')}`
  }
  
  // 7. 添加负面提示词（如果API支持）
  if (allNegativePrompts.length > 0) {
    resultPrompt += `, (negative prompt: ${allNegativePrompts.join(', ')})`
  }
  
  console.log('📊 提示词构建统计:')
  console.log('- 原始提示词:', prompt)
  console.log('- 智能优化:', optimizedResult.optimizedPrompt)
  console.log('- 质量评分:', optimizedResult.qualityScore)
  console.log('- 质量增强:', enhancementWords.join(', '))
  console.log('- 负面提示词:', allNegativePrompts.join(', '))
  console.log('- 最终提示词:', resultPrompt)
  
  return resultPrompt
}

/**
 * 预处理用户提示词
 * @param prompt 用户输入的原始提示词
 * @returns 预处理后的提示词
 */
function preprocessUserPrompt(prompt: string): string {
  if (!prompt.trim()) return ''
  
  // 1. 清理多余空格和特殊字符
  let cleaned = prompt.replace(/\s+/g, ' ').trim()
  
  // 2. 标准化标点符号
  cleaned = cleaned.replace(/[，。、；；]/g, ',')
  
  // 3. 移除重复的技术参数（将在后面统一添加）
  cleaned = cleaned.replace(/(8K|4K|分辨率|高清|细节|游戏素材|高质量|专业)/gi, '')
  
  // 4. 分割并清理元素
  const elements = cleaned.split(',').map(elem => elem.trim()).filter(Boolean)
  
  return elements.join(', ')
}

/**
 * 构建结构化提示词
 * @param processedPrompt 预处理后的提示词
 * @param params 生成参数
 * @returns 结构化的完整提示词
 */
function buildStructuredPrompt(processedPrompt: string, params: AssetGenerationParams): string {
  const { assetType, style, detailLevel, colorPalette, lighting } = params
  
  // 添加具体性增强前缀，减少抽象性
  const concretenessEnhancers = [
    'detailed game asset',
    'specific design',
    'clear definition',
    'well-defined shapes',
    'recognizable features',
    'game-ready graphics'
  ]
  
  // 根据资产类型添加具体描述
  const assetTypeSpecifics = {
    'character': 'character design, detailed features, clear facial expression, defined silhouette',
    'character-parts': 'character component, specific part design, detailed texture, game-ready element',
    'item': 'game item, prop design, clear object definition, recognizable shape',
    'environment': 'game environment, detailed background, specific location, clear scene composition',
    'ui': 'UI element, interface design, clear iconography, readable graphics',
    'ui-badges': 'badge design, emblem, clear symbol, defined icon',
    'effect': 'visual effect, particle design, specific animation frame, clear effect elements'
  }
  
  // 提示词组件权重系统
  const promptComponents = {
    // 核心主体 (权重最高)
    subject: extractSubject(processedPrompt),
    
    // 外貌特征
    appearance: extractAppearance(processedPrompt),
    
    // 服装装备
    equipment: extractEquipment(processedPrompt),
    
    // 姿势动作
    pose: extractPose(processedPrompt),
    
    // 表情神态
    expression: extractExpression(processedPrompt),
    
    // 背景环境
    background: extractBackground(processedPrompt),
    
    // 艺术风格
    artStyle: getArtStyleKeywords(style),
    
    // 技术参数
    technical: getTechnicalKeywords(detailLevel, colorPalette, lighting, assetType)
  }
  
  // 按权重顺序组装提示词
  let orderedComponents = [
    // 添加具体性增强词
    ...concretenessEnhancers,
    
    // 添加资产类型特定描述
    ...(assetType && assetTypeSpecifics[assetType as keyof typeof assetTypeSpecifics] 
      ? [assetTypeSpecifics[assetType as keyof typeof assetTypeSpecifics]] 
      : []),
    
    promptComponents.subject,
    promptComponents.appearance,
    promptComponents.equipment,
    promptComponents.pose,
    promptComponents.expression,
    promptComponents.background,
    promptComponents.artStyle,
    promptComponents.technical
  ].filter(Boolean)
  
  // 添加额外的具体性关键词
  if (detailLevel >= 60) {
    orderedComponents.push(
      'highly detailed',
      'sharp focus',
      'clear outlines',
      'defined textures',
      'professional game graphics'
    )
  }
  
  return orderedComponents.join(', ')
}

/**
 * 提取主体描述
 */
function extractSubject(prompt: string): string {
  const subjectPatterns = [
    /(魔法战士|战士|法师|巫师|骑士|弓箭手|刺客|牧师|德鲁伊)/i,
    /(机器人|机甲|AI|人工智能)/i,
    /(精灵|矮人|兽人|龙族|人类)/i,
    /(英雄|角色|人物|生物)/i
  ]
  
  for (const pattern of subjectPatterns) {
    const match = prompt.match(pattern)
    if (match) return match[1]
  }
  
  return ''
}

/**
 * 提取外貌特征
 */
function extractAppearance(prompt: string): string {
  const appearancePatterns = [
    /(头发|长发|短发|白发|银发|金发|黑发)/i,
    /(眼睛|蓝眼睛|绿眼睛|红眼睛|发光眼睛)/i,
    /(皮肤|肤色|苍白|古铜|黝黑)/i,
    /(身材|高大|瘦削|强壮|健美)/i,
    /(精致|英俊|美丽|可爱|威严)/i
  ]
  
  const features = appearancePatterns
    .map(pattern => {
      const match = prompt.match(pattern)
      return match ? match[0] : ''
    })
    .filter(Boolean)
  
  return features.join(', ')
}

/**
 * 提取服装装备
 */
function extractEquipment(prompt: string): string {
  const equipmentPatterns = [
    /(长袍|盔甲|护甲|皮甲|服装|衣服)/i,
    /(法杖|剑|弓|斧|枪|武器)/i,
    /(魔法|发光|能量|火焰|冰霜)/i,
    /(金色|银色|钢铁|皮革|布料)/i
  ]
  
  const items = equipmentPatterns
    .map(pattern => {
      const match = prompt.match(pattern)
      return match ? match[0] : ''
    })
    .filter(Boolean)
  
  return items.length > 0 ? items.join(', ') : '精美装备'
}

/**
 * 提取姿势动作
 */
function extractPose(prompt: string): string {
  const posePatterns = [
    /(站立|坐着|飞行|战斗|施法|瞄准)/i,
    /(动态|静态|姿势|动作|姿态)/i
  ]
  
  for (const pattern of posePatterns) {
    const match = prompt.match(pattern)
    if (match) return match[0]
  }
  
  return '站立姿势'
}

/**
 * 提取表情神态
 */
function extractExpression(prompt: string): string {
  const expressionPatterns = [
    /(坚定|自信|冷静|专注|愤怒|微笑)/i,
    /(表情|神态|气质|气场)/i
  ]
  
  for (const pattern of expressionPatterns) {
    const match = prompt.match(pattern)
    if (match) return match[0]
  }
  
  return '坚定表情'
}

/**
 * 提取背景环境
 */
function extractBackground(prompt: string): string {
  const backgroundPatterns = [
    /(森林|城堡|战场|城市|山脉|海洋)/i,
    /(魔法|科幻|奇幻|现代|古代)/i,
    /(背景|环境|场景)/i
  ]
  
  for (const pattern of backgroundPatterns) {
    const match = prompt.match(pattern)
    if (match) return match[0]
  }
  
  return '奇幻背景'
}

/**
 * 获取艺术风格关键词
 */
function getArtStyleKeywords(style: string): string {
  const styleMap: Record<string, string> = {
    'Fantasy': '奇幻艺术风格, 魔法元素, 神秘氛围',
    'Sci-Fi': '科幻风格, 未来科技, 高科技元素',
    'Cartoon': '卡通风格, 可爱设计, 明亮色彩',
    'Pixel Art': '像素艺术, 复古游戏风格, 8位像素',
    'Realistic': '写实风格, 照片级质量, 超高清细节',
    'Steampunk': '蒸汽朋克风格, 维多利亚时代, 机械元素',
    'Anime': '动漫风格, 日式艺术, 干净线条'
  }
  
  return styleMap[style] || '数字艺术风格'
}

/**
 * 获取技术参数关键词
 */
function getTechnicalKeywords(
  detailLevel: number, 
  colorPalette: string, 
  lighting: string, 
  assetType: string
): string {
  const keywords = []
  
  // 细节级别
  if (detailLevel >= 8) {
    keywords.push('超高细节', '精细纹理', '8K分辨率')
  } else if (detailLevel >= 5) {
    keywords.push('高细节', '精细设计', '4K分辨率')
  } else {
    keywords.push('适中细节', '清晰设计')
  }
  
  // 色彩方案
  const colorMap: Record<string, string> = {
    'Vibrant': '鲜艳色彩',
    'Muted': '柔和色调',
    'Dark': '暗黑配色',
    'Bright': '明亮色彩',
    'Monochromatic': '单色调'
  }
  keywords.push(colorMap[colorPalette] || '丰富色彩')
  
  // 光照效果
  const lightingMap: Record<string, string> = {
    'Soft': '柔和光照',
    'Hard': '强烈光照',
    'Dramatic': '戏剧化光照',
    'Neutral': '自然光照',
    'Ethereal': '空灵光照'
  }
  keywords.push(lightingMap[lighting] || '优质光照')
  
  // 素材类型特定参数
  keywords.push('专业游戏素材', '游戏就绪', '高质量渲染')
  
  return keywords.join(', ')
}

/**
 * 检查图像URL是否有效
 * @param imageUrl 图像URL
 * @returns Promise resolving to boolean indicating validity
 */
export async function isImageUrlValid(imageUrl: string): Promise<boolean> {
  try {
    const response = await fetch(imageUrl, { method: 'HEAD' })
    return response.ok && response.headers.get('content-type')?.startsWith('image/') || false
  } catch {
    return false
  }
}