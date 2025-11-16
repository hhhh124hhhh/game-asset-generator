import { NextRequest, NextResponse } from 'next/server';
import { aliyunWanxiangService, initAliyunWanxiang } from '@/lib/aliyun-wanxiang';

// 初始化通义万相
const aliyunEnabled = initAliyunWanxiang();

export async function POST(request: NextRequest) {
  try {
    if (!aliyunEnabled) {
      return NextResponse.json(
        { error: '通义万相API未配置，请设置API密钥' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { prompt, negativePrompt, width = 768, height = 768, seed, style } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: '缺少必需参数: prompt' },
        { status: 400 }
      );
    }

    // 调用通义万相生成图片
    const result = await aliyunWanxiangService.generateImage({
      prompt,
      negativePrompt,
      width,
      height,
      seed,
      style
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || '图片生成失败' },
        { status: 500 }
      );
    }

    // 如果有taskId，需要轮询结果
    if (result.taskId && !result.imageUrl) {
      const finalResult = await aliyunWanxiangService.waitForCompletion(result.taskId);
      
      if (!finalResult.success || !finalResult.imageUrl) {
        return NextResponse.json(
          { error: finalResult.error || '图片生成超时或失败' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        imageUrl: finalResult.imageUrl,
        service: 'aliyun-wanxiang'
      });
    }

    // 直接返回图片URL
    return NextResponse.json({
      success: true,
      imageUrl: result.imageUrl,
      service: 'aliyun-wanxiang'
    });

  } catch (error) {
    console.error('通义万相API错误:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}