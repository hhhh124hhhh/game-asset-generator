import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const prompt = searchParams.get('prompt')
    const width = searchParams.get('width') || '768'
    const height = searchParams.get('height') || '768'
    const model = searchParams.get('model') || 'flux'
    const seed = searchParams.get('seed') || Date.now().toString()

    if (!prompt) {
      return NextResponse.json(
        { error: '缺少prompt参数' },
        { status: 400 }
      )
    }

    // 构建Pollinations API URL
    const encodedPrompt = encodeURIComponent(prompt)
    const pollinationsUrl = `https://pollinations.ai/p/${encodedPrompt}?width=${width}&height=${height}&model=${model}&seed=${seed}`

    console.log('后端代理调用Pollinations:', pollinationsUrl)

    // 后端调用Pollinations API（绕过浏览器CORS限制）
    const response = await fetch(pollinationsUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GameAssetGenerator/1.0)',
        'Accept': 'image/*,*/*;q=0.8',
      },
      // 设置更长的超时时间
      signal: AbortSignal.timeout(60000) // 60秒超时
    })

    if (!response.ok) {
      throw new Error(`Pollinations API error: ${response.status} ${response.statusText}`)
    }

    // 检查响应类型
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.startsWith('image/')) {
      throw new Error(`响应不是图像格式: ${contentType}`)
    }

    // 获取图像数据
    const imageBuffer = await response.arrayBuffer()
    
    // 返回图像数据
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600', // 缓存1小时
      },
    })

  } catch (error) {
    console.error('Pollinations代理API错误:', error)
    
    let errorMessage = 'Pollinations服务连接失败'
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Pollinations API请求超时'
      } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
        errorMessage = 'Pollinations服务网络不可达，请检查网络连接'
      } else {
        errorMessage = error.message
      }
    }

    return NextResponse.json(
      { 
        error: errorMessage,
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, width = 768, height = 768, model = 'flux', seed } = body

    if (!prompt) {
      return NextResponse.json(
        { error: '缺少必需的prompt参数' },
        { status: 400 }
      )
    }

    // 分离正面和负面提示词
    let finalPrompt = prompt
    let negativePrompt = ''

    // 检查是否包含负面提示词
    const negativeMatch = prompt.match(/\(negative prompt:\s*([^)]+)\)/i)
    if (negativeMatch) {
      negativePrompt = negativeMatch[1].trim()
      // 从主提示词中移除负面提示词部分
      finalPrompt = prompt.replace(/\(negative prompt:\s*[^)]+\)/i, '').trim()
    }

    // 构建Pollinations API URL
    const apiUrl = new URL('https://pollinations.ai/p/' + encodeURIComponent(finalPrompt))
    
    // 添加查询参数
    apiUrl.searchParams.set('width', width.toString())
    apiUrl.searchParams.set('height', height.toString())
    apiUrl.searchParams.set('model', model)
    
    if (seed) {
      apiUrl.searchParams.set('seed', seed)
    }

    // 如果有负面提示词，添加到参数中
    if (negativePrompt) {
      apiUrl.searchParams.set('negative_prompt', negativePrompt)
    }

    console.log('调用Pollinations API:', apiUrl.toString())

    // 设置超时时间
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 60000) // 60秒超时

    try {
      const response = await fetch(apiUrl.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'image/*',
        }
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Pollinations API错误:', response.status, errorText)
        throw new Error(`Pollinations API错误: ${response.status} - ${errorText}`)
      }

      // 检查响应类型
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.startsWith('image/')) {
        const errorText = await response.text()
        console.error('非图像响应:', contentType, errorText)
        throw new Error(`API返回非图像内容: ${contentType}`)
      }

      // 获取图像数据
      const imageBuffer = await response.arrayBuffer()

      // 返回图像数据
      return new NextResponse(imageBuffer, {
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'no-cache',
        },
      })

    } catch (fetchError) {
      clearTimeout(timeoutId)
      
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        throw new Error('请求超时 - Pollinations API响应时间过长')
      }
      throw fetchError
    }

  } catch (error) {
    console.error('Pollinations代理错误:', error)
    
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    
    return NextResponse.json(
      { 
        error: 'Pollinations服务连接失败',
        details: errorMessage,
        suggestion: '请检查网络连接或尝试其他图像生成服务'
      },
      { status: 500 }
    )
  }
}