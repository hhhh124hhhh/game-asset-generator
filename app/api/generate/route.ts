import { NextRequest, NextResponse } from 'next/server'
import { generateGameAsset } from '@/lib/api'
import { AssetGenerationParams } from '@/types/index'
import { optimizePrompt } from '@/lib/intelligent-prompt-optimizer'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      prompt, 
      width = 768, 
      height = 768, 
      model = 'flux', 
      seed,
      assetType = 'item',
      style = 'fantasy',
      quality = 'high',
      negativePrompt,
      characterName,
      enableConsistency = false
    } = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    console.log('生成图片请求:', { 
      prompt, 
      width, 
      height, 
      model, 
      assetType, 
      style, 
      quality,
      enableConsistency 
    })

    // 使用智能提示词优化器
    const optimizationParams: AssetGenerationParams = {
      prompt,
      assetType,
      style,
      quality,
      negativePrompt,
      characterName,
      enableConsistency,
      detailLevel: 7,
      colorPalette: 'vibrant',
      lighting: 'dynamic',
      aspectRatio: '1:1',
      resolution: '768x768'
    }

    const optimizationResult = optimizePrompt(prompt, optimizationParams)
    console.log('提示词优化结果:', {
      original: prompt,
      optimized: optimizationResult.optimizedPrompt,
      qualityScore: optimizationResult.qualityScore,
      negativePromptQuality: optimizationResult.negativePromptQuality,
      consistencyApplied: optimizationResult.consistencyApplied
    })

    // 构建传统的AssetGenerationParams（保持向后兼容）
    const legacyParams: AssetGenerationParams = {
      assetType: assetType,
      style: style,
      detailLevel: quality === 'ultra' ? 10 : 
                  quality === 'high' ? 8 : 
                  quality === 'medium' ? 5 : 3,
      colorPalette: 'Vibrant',
      lighting: 'Neutral',
      aspectRatio: `${width}:${height}`,
      resolution: `${width}x${height}`,
      prompt: optimizationResult.optimizedPrompt,
      autoTranslate: true,
      negativePrompt: optimizationResult.negativePrompt
    }

    const result = await generateGameAsset(legacyParams)

    if (!result) {
      throw new Error('生成失败，未返回有效URL')
    }

    console.log('图片生成成功:', result)

    return NextResponse.json({
      success: true,
      url: result,
      prompt: optimizationResult.optimizedPrompt,
      originalPrompt: prompt,
      negativePrompt: optimizationResult.negativePrompt,
      width,
      height,
      model,
      seed: seed || Math.floor(Math.random() * 1000000),
      service: 'pollinations',
      timestamp: new Date().toISOString(),
      optimization: {
        qualityScore: optimizationResult.qualityScore,
        suggestions: optimizationResult.suggestions,
        assetType: optimizationResult.assetType,
        detectedStyle: optimizationResult.detectedStyle,
        complexity: optimizationResult.complexity,
        missingElements: optimizationResult.missingElements,
        negativePromptQuality: optimizationResult.negativePromptQuality,
        consistencyApplied: optimizationResult.consistencyApplied,
        styleProfile: optimizationResult.styleProfile?.name,
        characterProfile: optimizationResult.characterProfile?.name
      }
    })

  } catch (error) {
    console.error('图片生成错误:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to generate image',
        details: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}