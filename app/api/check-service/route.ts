import { NextRequest, NextResponse } from 'next/server'
import { apiServiceManager } from '@/lib/api-service-manager'

// 检查服务可用性
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const service = searchParams.get('service')
    
    if (!service) {
      return NextResponse.json(
        { error: 'Service parameter is required' },
        { status: 400 }
      )
    }
    
    const isAvailable = await apiServiceManager.checkServiceAvailability(service as any)
    
    return NextResponse.json({
      service,
      available: isAvailable,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('检查服务可用性失败:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check service availability',
        details: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    )
  }
}