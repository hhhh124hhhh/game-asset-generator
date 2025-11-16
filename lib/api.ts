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
    console.log('🚀 开始AI图像生成流程...')
    console.log('📋 输入参数:', JSON.stringify(params, null, 2))
    
    // 构建完整的提示词（现在是异步的）
    const fullPrompt = await buildFullPrompt(params.prompt, params)
    console.log('✨ 构建的完整提示词:', fullPrompt)
    
    // 最终检查：确保提示词是英文
    if (containsChinese(fullPrompt)) {
      console.error('❌ 严重错误：buildFullPrompt返回的提示词仍包含中文！')
      console.log('🔧 强制清理中文内容...')
      const cleanPrompt = fullPrompt.replace(/[\u4e00-\u9fff]/g, '').trim()
      console.log('🧹 清理后的提示词:', cleanPrompt)
      // 使用清理后的提示词
      return await generateWithPollinations({...params, prompt: cleanPrompt})
    }
    
    // 解析分辨率参数
    let width = 768, height = 768
    if (params.resolution) {
      const parts = params.resolution.split('x')
      width = parseInt(parts[0]) || 768
      height = parseInt(parts[1]) || 768
    }
    console.log('📐 图像尺寸:', `${width}x${height}`)
    
    // 选择最佳模型
    let selectedModel = 'flux' // 默认模型
    let negativePrompt = 'abstract, blurry, low quality, distorted, surreal, unrealistic, painting, cartoon'
    
    // 根据素材类型和需求选择模型
    if (params.assetType === 'character') {
      // 角色生成优先使用SDXL
      selectedModel = 'sdxl'
    } else if (params.assetType === 'item' || params.assetType === 'ui') {
      // 道具和UI元素使用支持透明背景的模型
      selectedModel = 'gptimage'
      negativePrompt += 'no transparency, white background'
    } else if (params.style === 'realistic') {
      // 真实风格尝试使用DALL-E 3
      selectedModel = 'dall-e-3'
    } else if (params.style === 'cartoon') {
      // 卡通风格使用SDXL
      selectedModel = 'sdxl'
    }
    
    console.log(`🤖 选择模型: ${selectedModel} for ${params.assetType}`)
    console.log('🚫 负向提示词:', negativePrompt || '无')
    
    console.log('📡 发送API请求到 Pollinations...')
    const requestData = {
      prompt: fullPrompt,
      width: width,
      height: height,
      model: selectedModel,
      seed: Date.now().toString(),
      // 添加质量控制参数
      quality: 'high',
      enhance: true,
      // 减少抽象性，增加具体性参数
      style: params.style || 'realistic',
      // 添加负向提示词避免抽象效果
      negative_prompt: negativePrompt,
      // 调整生成参数以获得更具体的结果
      cfg_scale: 7.5,
      steps: 30,
      // 透明背景支持（仅限gptimage模型）
      transparent: selectedModel === 'gptimage'
    }
    console.log('📦 API请求数据:', JSON.stringify(requestData, null, 2))
    
    // 通过后端代理调用Pollinations API
    const response = await fetch('/api/generate/pollinations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    })
    
    console.log('📡 API响应状态:', response.status, response.statusText)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ API错误响应:', errorData)
      throw new Error(errorData.error || `Pollinations API error: ${response.status}`)
    }
    
    // 检查响应类型
    const contentType = response.headers.get('content-type')
    console.log('📄 响应内容类型:', contentType)
    
    if (!contentType || !contentType.startsWith('image/')) {
      throw new Error(`响应不是图像格式: ${contentType}`)
    }
    
    console.log('🔄 处理图像数据...')
    // 获取图像数据并创建URL
    const imageBlob = await response.blob()
    console.log('📊 图像Blob大小:', imageBlob.size, 'bytes')
    
    const imageUrl = URL.createObjectURL(imageBlob)
    
    console.log(`✅ Pollinations图像生成成功! 模型: ${selectedModel}, URL:`, imageUrl)
    console.log('🎯 生成流程完成')
    
    return imageUrl
  } catch (error) {
    console.error('❌ Pollinations生成图像时出错:', error)
    
    const errorObj = error instanceof Error ? error : new Error(String(error))
    console.error('🔍 错误详情:', {
      name: errorObj.name,
      message: errorObj.message,
      stack: errorObj.stack
    })
    
    // 尝试使用服务降级策略
    try {
      console.log('🔄 Pollinations失败，尝试切换到其他服务...')
      const fallbackService = await apiServiceManager.switchToAvailableImageService()
      
      if (fallbackService !== 'pollinations') {
        console.log(`🔄 自动切换到 ${fallbackService} 服务`)
        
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
      console.error('❌ 服务降级也失败:', fallbackError)
    }
    
    // 提供更详细的错误信息
    if (errorObj instanceof Error) {
      if (errorObj.message.includes('超时')) {
        throw new Error('Pollinations API请求超时，请检查网络连接或尝试其他服务')
      } else if (errorObj.message.includes('网络不可达')) {
        throw new Error('Pollinations服务网络不可达，建议使用VPN或切换到国内服务')
      } else {
        throw new Error(`Pollinations服务连接失败: ${errorObj.message}`)
      }
    } else {
      throw new Error('Pollinations服务连接失败')
    }
  }
}

// 通义万相 API (国内服务)
async function generateWithAliyun(params: AssetGenerationParams): Promise<string> {
  try {
    console.log('🚀 开始阿里云通义万相图像生成...')
    console.log('📋 输入参数:', JSON.stringify(params, null, 2))
    
    // 构建完整的提示词
    const fullPrompt = await buildFullPrompt(params.prompt, params)
    console.log('✨ 构建的完整提示词:', fullPrompt)
    
    // 最终检查：确保提示词是英文
    if (containsChinese(fullPrompt)) {
      console.error('❌ 严重错误：buildFullPrompt返回的提示词仍包含中文！')
      console.log('🔧 强制清理中文内容...')
      const cleanPrompt = fullPrompt.replace(/[\u4e00-\u9fff]/g, '').trim()
      console.log('🧹 清理后的提示词:', cleanPrompt)
      // 使用清理后的提示词
      return await generateWithAliyun({...params, prompt: cleanPrompt})
    }
    
    // 解析分辨率参数
    let width = 768, height = 768
    if (params.resolution) {
      const parts = params.resolution.split('x')
      width = parseInt(parts[0]) || 768
      height = parseInt(parts[1]) || 768
    }
    console.log('📐 图像尺寸:', `${width}x${height}`)
    
    // 构建负向提示词
    let negativePrompt = ''
    if (params.assetType === 'character') {
      negativePrompt = '模糊, 低质量, 扭曲, 变形, 错误解剖, 多余肢体, 缺失肢体, 水印, 文字, 签名'
    } else if (params.assetType === 'item') {
      negativePrompt = '模糊, 低质量, 扭曲, 破损, 不完整, 水印, 文字, 签名'
    } else if (params.assetType === 'ui') {
      negativePrompt = '无透明背景, 白色背景'
    }
    console.log('🚫 负向提示词:', negativePrompt || '无')
    
    console.log('📡 发送API请求到阿里云通义万相...')
    const requestData = {
      prompt: fullPrompt,
      negative_prompt: negativePrompt,
      width: width,
      height: height,
      model: 'wanx-v1',
      seed: Date.now().toString(),
      steps: 30,
      cfg_scale: 7.5,
      style: params.style || 'realistic'
    }
    console.log('📦 API请求数据:', JSON.stringify(requestData, null, 2))
    
    const response = await fetch('/api/generate/aliyun', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    })
    
    console.log('📡 API响应状态:', response.status, response.statusText)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ API错误响应:', errorData)
      throw new Error(errorData.error || `阿里云API error: ${response.status}`)
    }
    
    const data = await response.json()
    console.log('📄 API响应数据:', JSON.stringify(data, null, 2))
    
    if (!data.success || !data.imageUrl) {
      throw new Error(data.error || '图片生成失败')
    }
    
    console.log('✅ 阿里云通义万相图像生成成功! URL:', data.imageUrl)
    console.log('🎯 生成流程完成')
    
    return data.imageUrl
  } catch (error) {
    console.error('❌ 阿里云通义万相生成图像时出错:', error)
    
    const errorObj = error instanceof Error ? error : new Error(String(error))
    console.error('🔍 错误详情:', {
      name: errorObj.name,
      message: errorObj.message,
      stack: errorObj.stack
    })
    
    // 尝试使用服务降级策略
    try {
      console.log('🔄 阿里云失败，尝试切换到其他服务...')
      const fallbackService = await apiServiceManager.switchToAvailableImageService()
      
      if (fallbackService !== 'aliyun') {
        console.log(`🔄 自动切换到 ${fallbackService} 服务`)
        
        // 根据降级服务调用相应的生成函数
        switch (fallbackService) {
          case 'pollinations':
            return await generateWithPollinations(params)
          case 'volcengine':
            return await generateWithVolcengine(params)
          default:
            throw error
        }
      }
    } catch (fallbackError) {
      console.error('❌ 服务降级也失败:', fallbackError)
    }
    
    throw new Error(`阿里云通义万相服务连接失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

/**
 * 生成游戏素材图像
 * @param params 生成参数
 * @returns Promise resolving to image URL
 */
export async function generateGameAsset(params: AssetGenerationParams): Promise<string> {
  try {
    console.log('🎮 开始游戏素材生成流程...')
    console.log('📋 输入参数:', JSON.stringify(params, null, 2))
    
    const config = apiServiceManager.getConfig()
    const selectedService = config.imageService
    console.log('🔧 当前使用的图像服务:', selectedService)
    
    console.log(`📡 使用 ${selectedService} 服务生成图片`)
    
    switch (selectedService) {
      case 'aliyun':
        console.log('📡 调用阿里云通义万相服务生成图像...')
        return await generateWithAliyun(params)
      
      case 'volcengine':
        console.log('📡 调用火山引擎服务生成图像...')
        return await generateWithVolcengine(params)
      
      case 'pollinations':
      default:
        console.log('📡 调用Pollinations服务生成图像...')
        return await generateWithPollinations(params)
    }
  } catch (error) {
    console.error('❌ 生成游戏素材失败:', error)
    console.error('🔍 错误详情:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    })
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
    console.log('🖼️ 开始以图生图流程...')
    console.log('📋 输入参数:', JSON.stringify(params, null, 2))
    
    const config = apiServiceManager.getConfig()
    const selectedService = config.imageService
    console.log('🔧 当前使用的图像服务:', selectedService)
    
    console.log(`📡 使用 ${selectedService} 服务进行以图生图`)
    
    // 构建完整的提示词
    const fullPrompt = await buildFullPrompt(params.prompt, params)
    console.log('✨ 构建的完整提示词:', fullPrompt)
    
    // 解析分辨率参数
    let width = 768, height = 768
    if (params.resolution) {
      const parts = params.resolution.split('x')
      width = parseInt(parts[0]) || 768
      height = parseInt(parts[1]) || 768
    }
    console.log('📐 图像尺寸:', `${width}x${height}`)
    console.log('⚙️ 以图生图参数:')
    console.log('- 参考图像:', params.referenceImage.substring(0, 50) + '...')
    console.log('- 变换强度:', params.img2imgStrength || 0.7)
    console.log('- 控制网络类型:', params.controlNetType || 'canny')
    console.log('- 生成模式:', params.generationMode || 'img2img')
    
    // 根据服务类型调用相应的以图生图API
    switch (selectedService) {
      case 'pollinations':
        console.log('📡 调用Pollinations服务进行以图生图...')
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
        console.log('📡 调用阿里云通义万相服务进行以图生图...')
        return await generateImg2ImgWithAliyun({
          prompt: fullPrompt,
          referenceImage: params.referenceImage,
          width,
          height,
          strength: params.img2imgStrength || 0.7,
          negativePrompt: params.negativePrompt
        })
      
      case 'volcengine':
        console.log('📡 调用火山引擎服务进行以图生图...')
        return await generateImg2ImgWithVolcengine({
          prompt: fullPrompt,
          referenceImage: params.referenceImage,
          width,
          height,
          strength: params.img2imgStrength || 0.7,
          negativePrompt: params.negativePrompt
        })
      
      default:
        console.error(`❌ 不支持以图生图的服务: ${selectedService}`)
        throw new Error(`不支持以图生图的服务: ${selectedService}`)
    }
  } catch (error) {
    console.error('❌ 以图生图失败:', error)
    console.error('🔍 错误详情:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    })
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
export async function buildFullPrompt(prompt: string, params: Omit<AssetGenerationParams, 'prompt'>): Promise<string> {
  const { assetType, style, detailLevel, colorPalette, lighting, autoTranslate, negativePrompt } = params
  
  console.log('🚀 开始构建完整提示词...')
  console.log('📝 原始输入:', { prompt, assetType, style, autoTranslate })
  
  // 1. 预处理用户提示词 - 清理和标准化
  console.log('🧹 预处理用户提示词...')
  const cleanedPrompt = preprocessUserPrompt(prompt)
  console.log('✨ 清理后提示词:', cleanedPrompt)
  
  // 2. 智能检测提示词语言和质量
  const languageAnalysis = analyzePromptLanguage(cleanedPrompt)
  console.log('🌍 语言分析:', languageAnalysis)
  
  // 3. 使用智能提示词优化器
  console.log('🧠 使用智能提示词优化器...')
  const optimizedResult = optimizePrompt(cleanedPrompt, {
    prompt: cleanedPrompt,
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
  console.log('- 检测风格:', optimizedResult.detectedStyle)
  console.log('- 负面提示词:', optimizedResult.negativePrompt)
  
  // 4. 强制翻译决策 - 确保AI只接收英文
  let finalPrompt = optimizedResult.optimizedPrompt
  let enhancementWords: string[] = []
  let translationApplied = false
  
  // 强制检查并翻译任何中文内容
  console.log('🔍 强制检查中文内容...')
  if (containsChinese(finalPrompt)) {
    console.log('🌐 检测到中文，强制翻译为英文...')
    try {
      const translationResult = await translateForAI(finalPrompt)
      if (translationResult.success) {
        finalPrompt = translationResult.translatedText
        translationApplied = true
        console.log('✅ 强制翻译完成:', finalPrompt)
        if (translationResult.enhancement.length > 0) {
          enhancementWords = translationResult.enhancement.slice(0, 10) // 限制增强词数量
          console.log('🚀 添加AI优化词:', enhancementWords.join(', '))
        }
      } else {
        console.error('❌ 强制翻译失败:', translationResult.error)
        // 如果翻译失败，强制清理中文内容
        finalPrompt = finalPrompt.replace(/[\u4e00-\u9fff]/g, '').trim()
        console.log('🧹 强制清理中文后的提示词:', finalPrompt)
      }
    } catch (translationError) {
      console.error('❌ 翻译过程出错:', translationError)
      // 如果翻译过程出错，强制清理中文内容
      finalPrompt = finalPrompt.replace(/[\u4e00-\u9fff]/g, '').trim()
      console.log('🧹 出错后清理中文的提示词:', finalPrompt)
    }
  } else {
    console.log('🎯 提示词已是英文，无需翻译')
  }
  
  // 最终验证：确保没有中文字符
  if (containsChinese(finalPrompt)) {
    console.warn('⚠️ 翻译后仍包含中文，强制清理')
    finalPrompt = finalPrompt.replace(/[\u4e00-\u9fff]/g, '').trim()
  }
  
  // 5. 构建结构化提示词
  console.log('🏗️ 构建结构化提示词...')
  const structuredPrompt = buildStructuredPrompt(finalPrompt, params)
  console.log('📐 结构化结果:', structuredPrompt.substring(0, 200) + (structuredPrompt.length > 200 ? '...' : ''))
  
  // 6. 智能合并负面提示词
  const allNegativePrompts = mergeNegativePrompts(
    negativePrompt, 
    optimizedResult.negativePrompt,
    translationApplied ? enhancementWords.filter(w => w.includes('deformed') || w.includes('bad')) : []
  )
  
  // 7. 构建最终提示词
  let resultPrompt = structuredPrompt
  
  // 添加翻译增强词（避免重复）
  const uniqueEnhancements = enhancementWords.filter(word => 
    !structuredPrompt.toLowerCase().includes(word.toLowerCase())
  )
  if (uniqueEnhancements.length > 0) {
    resultPrompt += `, ${uniqueEnhancements.join(', ')}`
  }
  
  // 添加负面提示词
  if (allNegativePrompts.length > 0) {
    resultPrompt += `, (negative prompt: ${allNegativePrompts.join(', ')})`
  }
  
  // 8. 最终质量检查和日志
  const finalAnalysis = analyzePromptQuality(resultPrompt)
  console.log('📊 提示词构建完成统计:')
  console.log('- 原始提示词:', prompt)
  console.log('- 语言分析:', languageAnalysis)
  console.log('- 智能优化:', optimizedResult.optimizedPrompt.substring(0, 100) + '...')
  console.log('- 翻译应用:', translationApplied)
  console.log('- 质量评分:', optimizedResult.qualityScore)
  console.log('- 最终长度:', resultPrompt.length, '字符')
  console.log('- 负面提示词数量:', allNegativePrompts.length)
  console.log('🎯 最终提示词预览:', resultPrompt.substring(0, 150) + (resultPrompt.length > 150 ? '...' : ''))
  
  return resultPrompt
}

/**
 * 分析提示词语言构成
 */
function analyzePromptLanguage(prompt: string): {
  hasChinese: boolean;
  hasEnglish: boolean;
  mixed: boolean;
  chineseRatio: number;
  englishRatio: number;
  totalChars: number;
} {
  const chineseChars = (prompt.match(/[\u4e00-\u9fff]/g) || []).length
  const englishChars = (prompt.match(/[a-zA-Z]/g) || []).length
  const totalChars = prompt.replace(/\s/g, '').length
  
  return {
    hasChinese: chineseChars > 0,
    hasEnglish: englishChars > 0,
    mixed: chineseChars > 0 && englishChars > 0,
    chineseRatio: totalChars > 0 ? chineseChars / totalChars : 0,
    englishRatio: totalChars > 0 ? englishChars / totalChars : 0,
    totalChars
  }
}

/**
 * 智能合并负面提示词
 */
function mergeNegativePrompts(
  userNegative?: string,
  optimizedNegative?: string,
  translationNegative: string[] = []
): string[] {
  const allPrompts = [
    ...(userNegative ? userNegative.split(',').map(p => p.trim()) : []),
    ...(optimizedNegative ? optimizedNegative.split(',').map(p => p.trim()) : []),
    ...translationNegative
  ]
  
  // 去重并过滤空值
  const uniquePrompts = [...new Set(allPrompts.filter(Boolean))]
  
  // 按重要性排序（变形相关词优先）
  const priorityKeywords = [
    'deformed', 'distorted', 'disfigured', 'malformed', 'bad anatomy',
    'extra fingers', 'missing limbs', 'fused fingers', 'ugly'
  ]
  
  return uniquePrompts.sort((a, b) => {
    const aPriority = priorityKeywords.some(keyword => a.toLowerCase().includes(keyword)) ? 0 : 1
    const bPriority = priorityKeywords.some(keyword => b.toLowerCase().includes(keyword)) ? 0 : 1
    return aPriority - bPriority
  })
}

/**
 * 分析提示词质量
 */
function analyzePromptQuality(prompt: string): {
  length: number;
  wordCount: number;
  hasQualityKeywords: boolean;
  hasStyleKeywords: boolean;
  complexity: 'simple' | 'medium' | 'complex';
} {
  const words = prompt.split(/\s+/).filter(Boolean)
  const qualityKeywords = ['high quality', 'detailed', 'masterpiece', 'professional', '8k', '4k']
  const styleKeywords = ['style', 'art', 'design', 'anime', 'realistic', 'pixel', 'cartoon']
  
  const hasQualityKeywords = qualityKeywords.some(keyword => 
    prompt.toLowerCase().includes(keyword)
  )
  const hasStyleKeywords = styleKeywords.some(keyword => 
    prompt.toLowerCase().includes(keyword)
  )
  
  let complexity: 'simple' | 'medium' | 'complex' = 'simple'
  if (words.length > 20) complexity = 'complex'
  else if (words.length > 10) complexity = 'medium'
  
  return {
    length: prompt.length,
    wordCount: words.length,
    hasQualityKeywords,
    hasStyleKeywords,
    complexity
  }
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