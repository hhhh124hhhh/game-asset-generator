import { NextRequest, NextResponse } from 'next/server'
import { apiServiceManager } from '@/lib/api-service-manager'

// 获取当前API配置
export async function GET() {
  try {
    const config = apiServiceManager.getConfig()
    const availableImageServices = apiServiceManager.getAvailableImageServices()
    const availableTranslateServices = apiServiceManager.getAvailableTranslateServices()
    
    return NextResponse.json({
      config,
      availableServices: {
        image: availableImageServices,
        translate: availableTranslateServices
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('获取配置失败:', error)
    return NextResponse.json(
      { error: 'Failed to get configuration' },
      { status: 500 }
    )
  }
}

// 更新API配置
export async function POST(request: NextRequest) {
  try {
    const { imageService, translateService } = await request.json()
    
    if (imageService) {
      apiServiceManager.setImageService(imageService)
    }
    
    if (translateService) {
      apiServiceManager.setTranslateService(translateService)
    }
    
    const updatedConfig = apiServiceManager.getConfig()
    
    return NextResponse.json({
      config: updatedConfig,
      message: 'Configuration updated successfully',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('更新配置失败:', error)
    return NextResponse.json(
      { error: 'Failed to update configuration' },
      { status: 500 }
    )
  }
}