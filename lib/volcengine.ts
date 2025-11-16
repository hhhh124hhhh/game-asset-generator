import { AssetGenerationParams } from '@/types'

/**
 * 火山引擎豆包Seedream 4.0 API集成
 * 基于官方文档实现的高质量图像生成服务
 */

// 火山引擎API配置
const VOLCENGINE_CONFIG = {
  // 火山方舟API端点 - 北京区域
  endpoint: 'https://ark.cn-beijing.volces.com/api/v3',
  // 豆包Seedream 4.0模型名称
  model: 'doubao-seedream-4-0-250828',
  // 默认API密钥（需要用户配置）
  apiKey: process.env.VOLCENGINE_API_KEY || '',
  // 默认请求超时时间（毫秒）
  timeout: 60000
}

/**
 * 构建豆包Seedream 4.0 API请求
 * @param prompt 图像生成提示词
 * @param params 生成参数
 * @returns API请求配置
 */
function buildVolcengineRequest(prompt: string, params: AssetGenerationParams) {
  // 解析分辨率
  let width = 1024, height = 1024
  if (params.resolution) {
    const [w, h] = params.resolution.split('x')
    width = parseInt(w) || 1024
    height = parseInt(h) || 1024
  }

  // 分离正面和负面提示词
  let finalPrompt = prompt
  let negativePrompt = params.negativePrompt || ''

  // 检查是否包含负面提示词
  const negativeMatch = prompt.match(/\(negative prompt:\s*([^)]+)\)/i)
  if (negativeMatch) {
    negativePrompt = negativeMatch[1].trim()
    // 从主提示词中移除负面提示词部分
    finalPrompt = prompt.replace(/\(negative prompt:\s*[^)]+\)/i, '').trim()
  }

  // 构建请求体
  const requestBody: {
    model: string
    prompt: string
    width: number
    height: number
    quality: string
    seed: number
    n: number
    response_format: string
    style?: string
    negative_prompt?: string
  } = {
    model: VOLCENGINE_CONFIG.model,
    prompt: finalPrompt,
    // 图像生成参数
    width: width,
    height: height,
    // 质量设置
    quality: 'standard',
    // 种子值，确保可重现性
    seed: Date.now(),
    // 生成数量
    n: 1,
    // 响应格式
    response_format: 'url'
  }

  // 如果有负面提示词，添加到请求中
  if (negativePrompt) {
    requestBody.negative_prompt = negativePrompt
  }

  // 根据资产类型调整参数
  if (params.assetType === 'ui' || params.assetType === 'item') {
    // UI元素需要透明背景
    requestBody.response_format = 'b64_json'
  }

  // 添加风格参数
  if (params.style) {
    requestBody.style = params.style
  }

  // 构建请求配置
  const requestConfig = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${VOLCENGINE_CONFIG.apiKey}`,
      'User-Agent': 'GameAssetGenerator/1.0'
    },
    body: JSON.stringify(requestBody)
  }

  return { url: `${VOLCENGINE_CONFIG.endpoint}/images/generations`, config: requestConfig }
}

/**
 * 使用火山引擎豆包Seedream 4.0生成图像
 * @param params 生成参数
 * @returns Promise resolving to image URL
 */
export async function generateWithVolcengine(params: AssetGenerationParams): Promise<string> {
  try {
    // 检查API密钥
    if (!VOLCENGINE_CONFIG.apiKey) {
      throw new Error('火山引擎API密钥未配置，请在设置中添加VOLCENGINE_API_KEY')
    }

    console.log('🔥 使用火山引擎豆包Seedream 4.0生成图片')
    console.log('模型:', VOLCENGINE_CONFIG.model)
    console.log('分辨率:', params.resolution || '1024x1024')

    // 构建完整提示词
    const fullPrompt = await buildVolcenginePrompt(params)
    console.log('生成提示词:', fullPrompt)

    // 构建API请求
    const { url, config } = buildVolcengineRequest(fullPrompt, params)
    
    // 添加超时控制
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), VOLCENGINE_CONFIG.timeout)

    console.log('调用火山引擎API:', url)

    // 发送请求
    const response = await fetch(url, {
      ...config,
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `火山引擎API错误 ${response.status}: ${errorData.error?.message || response.statusText}`
      )
    }

    const data = await response.json()

    // 处理响应
    if (!data.data || !data.data[0]) {
      throw new Error('火山引擎API返回数据格式错误')
    }

    const imageData = data.data[0]
    let imageUrl: string

    if (imageData.url) {
      // 直接返回URL
      imageUrl = imageData.url
      console.log('✅ 火山引擎图像生成成功! URL:', imageUrl)
    } else if (imageData.b64_json) {
      // 处理base64图像数据
      const base64Data = imageData.b64_json
      const mimeType = 'image/png'
      const byteCharacters = atob(base64Data)
      const byteNumbers = new Array(byteCharacters.length)
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: mimeType })
      imageUrl = URL.createObjectURL(blob)
      
      console.log('✅ 火山引擎图像生成成功! Base64转Blob URL:', imageUrl)
    } else {
      throw new Error('火山引擎API未返回有效的图像数据')
    }

    return imageUrl

  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('火山引擎API请求超时，请稍后重试')
    }
    
    console.error('❌ 火山引擎生成图像时出错:', error)
    throw error
  }
}

/**
 * 构建适合豆包Seedream 4.0的提示词
 * @param params 生成参数
 * @returns 优化后的提示词
 */
async function buildVolcenginePrompt(params: AssetGenerationParams): Promise<string> {
  const { assetType, style, detailLevel, colorPalette, lighting, prompt, negativePrompt } = params

  // 豆包Seedream 4.0优化的提示词结构
  let optimizedPrompt = prompt

  // 添加资产类型描述
  const assetTypeDescriptions = {
    '角色精灵': 'game character sprite, game character design',
    '道具物品': 'game item, game prop, game object',
    '场景背景': 'game background, game scene, game environment',
    'UI元素': 'UI element, user interface element, game UI',
    '图标徽章': 'icon, badge, game icon, emblem',
    '特效动画': 'game effect, visual effect, animation effect'
  }

  if (assetType && assetTypeDescriptions[assetType as keyof typeof assetTypeDescriptions]) {
    optimizedPrompt = `${assetTypeDescriptions[assetType as keyof typeof assetTypeDescriptions]}, ${optimizedPrompt}`
  }

  // 添加风格描述
  const styleDescriptions = {
    '像素风': 'pixel art style, 8-bit, 16-bit, retro gaming',
    '卡通风': 'cartoon style, anime style, cute, colorful',
    '写实风': 'realistic style, photorealistic, detailed, high quality',
    '手绘风': 'hand-drawn style, artistic, illustration, sketch style',
    '低多边形': 'low poly style, polygon art, geometric, minimalist'
  }

  if (style && styleDescriptions[style as keyof typeof styleDescriptions]) {
    optimizedPrompt = `${optimizedPrompt}, ${styleDescriptions[style as keyof typeof styleDescriptions]}`
  }

  // 添加细节等级
  const detailDescriptions = {
    '简洁': 'simple, clean, minimal details',
    '标准': 'standard details, balanced',
    '精细': 'highly detailed, intricate, fine details, rich textures'
  }

  // 将数字detailLevel映射为中文描述
  const detailLevelMap: { [key: number]: string } = {
    1: '简洁',
    2: '标准',
    3: '精细'
  }

  const detailLevelKey = detailLevelMap[detailLevel] || '标准'
  if (detailLevel && detailDescriptions[detailLevelKey as keyof typeof detailDescriptions]) {
    optimizedPrompt = `${optimizedPrompt}, ${detailDescriptions[detailLevelKey as keyof typeof detailDescriptions]}`
  }

  // 添加色彩描述
  if (colorPalette && colorPalette !== '自动') {
    optimizedPrompt = `${optimizedPrompt}, ${colorPalette} color scheme`
  }

  // 添加光照描述
  const lightingDescriptions = {
    '自然光': 'natural lighting, daylight',
    '戏剧光': 'dramatic lighting, high contrast',
    '柔和光': 'soft lighting, gentle shadows',
    '霓虹光': 'neon lighting, glowing, vibrant colors'
  }

  if (lighting && lightingDescriptions[lighting as keyof typeof lightingDescriptions]) {
    optimizedPrompt = `${optimizedPrompt}, ${lightingDescriptions[lighting as keyof typeof lightingDescriptions]}`
  }

  // 添加游戏资产通用优化词
  optimizedPrompt = `${optimizedPrompt}, game asset, transparent background, high quality, sharp edges, game ready`

  // 如果有负面提示词，添加到提示词中
  if (negativePrompt) {
    optimizedPrompt = `${optimizedPrompt} (negative prompt: ${negativePrompt})`
  }

  return optimizedPrompt
}

/**
 * 检查火山引擎API配置
 * @returns 配置状态
 */
export function checkVolcengineConfig(): { 
  configured: boolean
  missing: string[]
  model: string
} {
  const missing = []
  
  if (!VOLCENGINE_CONFIG.apiKey) {
    missing.push('API密钥 (VOLCENGINE_API_KEY)')
  }

  return {
    configured: missing.length === 0,
    missing,
    model: VOLCENGINE_CONFIG.model
  }
}

/**
 * 更新火山引擎API配置
 * @param apiKey 新的API密钥
 */
export function updateVolcengineConfig(apiKey: string): void {
  VOLCENGINE_CONFIG.apiKey = apiKey
  console.log('✅ 火山引擎API配置已更新')
}

/**
 * 获取火山引擎API配置信息
 * @returns 配置信息
 */
export function getVolcengineConfig(): {
  model: string
  endpoint: string
  configured: boolean
} {
  return {
    model: VOLCENGINE_CONFIG.model,
    endpoint: VOLCENGINE_CONFIG.endpoint,
    configured: !!VOLCENGINE_CONFIG.apiKey
  }
}