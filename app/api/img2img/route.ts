import { NextRequest, NextResponse } from 'next/server'
import { generateImage } from '@/lib/api'
import { AssetGenerationParams } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      prompt,
      assetType,
      style,
      aspectRatio,
      resolution,
      referenceImage,
      img2imgStrength = 0.7,
      controlNetType = 'canny',
      generationMode = 'img2img',
      autoTranslate = true,
      negativePrompt,
      quality = 'high'
    }: AssetGenerationParams & {
      referenceImage?: string
      img2imgStrength?: number
      controlNetType?: string
      generationMode?: 'text2img' | 'img2img'
    } = body

    // 验证必要参数
    if (generationMode === 'img2img' && !referenceImage) {
      return NextResponse.json(
        { error: '以图生图模式需要提供参考图像' },
        { status: 400 }
      )
    }

    // 构建以图生图的提示词
    let finalPrompt = prompt
    if (!finalPrompt && generationMode === 'img2img') {
      // 如果没有提供修改提示词，使用默认的保持风格提示
      finalPrompt = `maintain the style and composition, enhance quality, ${style} ${assetType} game asset`
    }

    // 构建完整的提示词
    const fullPrompt = `${finalPrompt}, ${style} style, game asset, high quality, detailed${assetType ? `, ${assetType}` : ''}`

    // 调用以图生图API
    const imageUrl = await generateImage({
      prompt: fullPrompt,
      width: parseInt(resolution.split('x')[0]),
      height: parseInt(resolution.split('x')[1]),
      seed: -1,
      n: 1,
      model: 'pollinations', // 可以根据需要选择模型
      // 以图生图特有参数
      reference_image: referenceImage,
      strength: img2imgStrength,
      controlnet: controlNetType,
      mode: generationMode,
      negative_prompt: negativePrompt,
      quality: quality,
      // 其他参数
      style: style,
      aspect_ratio: aspectRatio,
      auto_translate: autoTranslate
    })

    if (!imageUrl) {
      throw new Error('Failed to generate image')
    }

    return NextResponse.json({
      success: true,
      imageUrl,
      params: {
        prompt: fullPrompt,
        generationMode,
        img2imgStrength,
        controlNetType,
        referenceImage: !!referenceImage
      }
    })

  } catch (error) {
    console.error('Img2Img generation error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to generate image from reference',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}