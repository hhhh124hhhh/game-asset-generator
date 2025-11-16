import { NextRequest, NextResponse } from 'next/server'

// 检查各种网络连接状态
export async function GET(request: NextRequest) {
  const results = {
    timestamp: new Date().toISOString(),
    tests: [] as Array<{
      name: string
      status: 'success' | 'error' | 'timeout'
      message: string
      responseTime?: number
    }>
  }

  // 测试函数
  async function testConnection(name: string, url: string, timeout = 10000) {
    const startTime = Date.now()
    
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)
      
      const response = await fetch(url, {
        method: 'HEAD', // 使用HEAD请求减少数据传输
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; NetworkCheck/1.0)'
        }
      })
      
      clearTimeout(timeoutId)
      const responseTime = Date.now() - startTime
      
      results.tests.push({
        name,
        status: response.ok ? 'success' : 'error',
        message: `HTTP ${response.status} ${response.statusText}`,
        responseTime
      })
      
    } catch (error) {
      const responseTime = Date.now() - startTime
      
      let message = '连接失败'
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          message = '连接超时'
        } else if (error.message.includes('ENOTFOUND')) {
          message = 'DNS解析失败'
        } else if (error.message.includes('ECONNREFUSED')) {
          message = '连接被拒绝'
        } else {
          message = error.message
        }
      }
      
      results.tests.push({
        name,
        status: 'error',
        message,
        responseTime
      })
    }
  }

  // 并行测试各种连接
  const tests = [
    { name: '本地网络连接', url: 'http://localhost:3000' },
    { name: 'DNS解析测试', url: 'https://www.google.com' },
    { name: 'Pollinations API', url: 'https://pollinations.ai' },
    { name: '火山引擎API', url: 'https://ark.cn-beijing.volces.com' },
    { name: '阿里云API', url: 'https://dashscope.aliyuncs.com' },
    { name: '百度翻译API', url: 'https://fanyi-api.baidu.com' },
    { name: '备用图片服务', url: 'https://picsum.photos' }
  ]

  // 并行执行所有测试
  await Promise.all(tests.map(test => 
    testConnection(test.name, test.url)
  ))

  // 分析结果
  const successCount = results.tests.filter(t => t.status === 'success').length
  const errorCount = results.tests.filter(t => t.status === 'error').length
  
  const summary = {
    total: results.tests.length,
    success: successCount,
    error: errorCount,
    recommendation: getRecommendation(results.tests)
  }

  return NextResponse.json({
    ...results,
    summary
  })
}

function getRecommendation(tests: Array<{name: string, status: string, message: string}>): string[] {
  const recommendations: string[] = []
  
  const pollinationsTest = tests.find(t => t.name === 'Pollinations API')
  const localTest = tests.find(t => t.name === '本地网络连接')
  const dnsTest = tests.find(t => t.name === 'DNS解析测试')
  
  if (localTest?.status === 'error') {
    recommendations.push('本地服务器可能未启动，请运行 npm run dev')
  }
  
  if (dnsTest?.status === 'error') {
    recommendations.push('DNS解析失败，请检查网络连接或更换DNS服务器')
  }
  
  if (pollinationsTest?.status === 'error') {
    recommendations.push('Pollinations API连接失败，建议：')
    recommendations.push('1. 确保VPN已正确连接并启用全局代理')
    recommendations.push('2. 尝试切换到其他VPN节点或服务器')
    recommendations.push('3. 检查防火墙设置')
    recommendations.push('4. 使用国内服务（火山引擎或通义万相）作为替代')
  }
  
  const successServices = tests.filter(t => t.status === 'success' && t.name.includes('API'))
  if (successServices.length > 0) {
    recommendations.push(`可用服务: ${successServices.map(t => t.name).join(', ')}`)
  }
  
  if (recommendations.length === 0) {
    recommendations.push('网络连接正常，所有服务可用')
  }
  
  return recommendations
}