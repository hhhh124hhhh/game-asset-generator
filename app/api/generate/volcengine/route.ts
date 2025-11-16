import { NextRequest, NextResponse } from 'next/server'
import { AssetGenerationParams } from '@/types'
import { generateWithVolcengine } from '@/lib/volcengine'

export async function POST(request: NextRequest) {
  try {
    console.log('🔥 火山引擎豆包生图4.0 API请求')
    
    const body = await request.json()
    const { prompt, width, height, seed, ...otherParams } = body

    // 验证必要参数
    if (!prompt) {
      return NextResponse.json(
        { 
          success: false, 
          error: '缺少必要参数: prompt' 
        },
        { status: 400 }
      )
    }

    // 构建AssetGenerationParams
    const params: AssetGenerationParams = {
      assetType: 'item', // 修复类型
      style: 'realistic', // 修复类型
      detailLevel: 7,
      colorPalette: 'vibrant',
      lighting: 'dynamic',
      aspectRatio: width && height ? `${width}:${height}` : '1:1',
      prompt: prompt,
      autoTranslate: otherParams.autoTranslate !== false,
      resolution: width && height ? `${width}x${height}` : '1024x1024'
    }

    console.log('生成参数:', params)

    // 调用火山引擎API生成图片
    const imageUrl = await generateWithVolcengine(params)

    // 返回成功响应
    const response = {
      success: true,
      imageUrl: imageUrl,
      service: 'volcengine',
      model: 'doubao-seedream-4-0-250828',
      timestamp: new Date().toISOString(),
      params: {
        prompt: params.prompt,
        resolution: params.resolution,
        assetType: params.assetType,
        style: params.style
      }
    }

    console.log('✅ 火山引擎API响应成功:', response)
    return NextResponse.json(response)

  } catch (error) {
    console.error('❌ 火山引擎API错误:', error)
    
    // 返回错误响应
    const errorResponse = {
      success: false,
      error: error instanceof Error ? error.message : '图片生成失败',
      service: 'volcengine',
      timestamp: new Date().toISOString()
    }

    return NextResponse.json(errorResponse, { status: 500 })
  }
}

// GET方法用于检查API状态
export async function GET() {
  try {
    const { checkVolcengineConfig, getVolcengineConfig } = await import('@/lib/volcengine')
    
    const configStatus = checkVolcengineConfig()
    const configInfo = getVolcengineConfig()

    return NextResponse.json({
      success: true,
      service: 'volcengine',
      status: 'available',
      config: {
        model: configInfo.model,
        endpoint: configInfo.endpoint,
        configured: configStatus.configured,
        missing: configStatus.missing
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'API状态检查失败',
      service: 'volcengine',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}