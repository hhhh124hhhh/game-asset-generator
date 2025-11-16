import { NextRequest, NextResponse } from 'next/server';
import { baiduTranslateService, initBaiduTranslate } from '@/lib/baidu-translate';

// 初始化百度翻译
const baiduEnabled = initBaiduTranslate();

// 百度翻译API
async function translateWithBaidu(text: string, targetLang: 'en' | 'zh'): Promise<{
  translatedText: string;
  originalLang: string;
}> {
  try {
    if (!baiduEnabled) {
      throw new Error('百度翻译未启用');
    }

    const from = targetLang === 'en' ? 'zh' : 'en';
    const to = targetLang;
    
    const translatedText = await baiduTranslateService.translate(text, from, to);
    
    return {
      translatedText,
      originalLang: from
    };
  } catch (error) {
    console.error('百度翻译错误:', error);
    throw error;
  }
}

// 本地备用翻译
function translateLocal(text: string, targetLang: 'en' | 'zh'): {
  translatedText: string;
  originalLang: string;
} {
  const translations: Record<string, string> = {
    // 角色相关
    '角色': 'character',
    '人物': 'character', 
    '英雄': 'hero',
    '机器人': 'robot',
    '机甲': 'mecha',
    '科幻': 'sci-fi',
    '激光眼': 'laser eyes',
    '激光': 'laser',
    '眼睛': 'eyes',
    '设计': 'design',
    
    // 装备相关
    '精美装备': 'exquisite equipment',
    '装备': 'equipment',
    '精美': 'exquisite',
    '精致': 'delicate',
    '武器': 'weapon',
    '盔甲': 'armor',
    
    // 姿势和表情
    '站立姿势': 'standing pose',
    '站': 'standing',
    '站立': 'standing',
    '姿势': 'pose',
    '坚定表情': 'determined expression',
    '坚定': 'determined',
    '表情': 'facial expression',
    
    // 背景和环境
    '奇幻背景': 'fantasy background',
    '奇幻': 'fantasy',
    '背景': 'background',
    '环境': 'environment',
    '场景': 'scene',
    
    // 艺术风格
    '奇幻艺术风格': 'fantasy art style',
    '艺术风格': 'art style',
    '风格': 'style',
    '艺术': 'art',
    '像素': 'pixel art',
    '卡通': 'cartoon',
    '写实': 'realistic',
    '动漫': 'anime',
    '3D': '3D',
    '2D': '2D',
    
    // 元素和效果
    '魔法元素': 'magic elements',
    '魔法': 'magic',
    '元素': 'elements',
    '神秘氛围': 'mysterious atmosphere',
    '神秘': 'mysterious',
    '氛围': 'atmosphere',
    '效果': 'effects',
    '特效': 'special effects',
    
    // 质量和细节
    '高质量': 'high quality',
    '细节丰富': 'detailed',
    '丰富': 'rich',
    '细节': 'details',
    '精细': 'detailed',
    '精细纹理': 'fine texture',
    '纹理': 'texture',
    '超高细节': 'ultra high detail',
    '超高': 'ultra high',
    '超': 'ultra',
    '高': 'high',
    
    // 分辨率
    '8K分辨率': '8K resolution',
    '8K': '8K',
    '分辨率': 'resolution',
    '4K': '4K',
    'HD': 'HD',
    '高清': 'high definition',
    
    // 色彩和光照
    '鲜艳色彩': 'vibrant colors',
    '鲜艳': 'vibrant',
    '色彩': 'colors',
    '颜色': 'colors',
    '柔和光照': 'soft lighting',
    '柔和': 'soft',
    '光照': 'lighting',
    '光线': 'light',
    '光': 'light',
    
    // 游戏相关
    '专业游戏素材': 'professional game asset',
    '游戏素材': 'game asset',
    '素材': 'asset',
    '游戏就绪': 'game ready',
    '游戏': 'game',
    '就绪': 'ready',
    '专业': 'professional',
    
    // 渲染相关
    '高质量渲染': 'high quality rendering',
    '渲染': 'rendering',
    
    // 连接词和介词
    '带': 'with',
    '的': '',
    '带激光眼的': 'with laser eyes',
    '和': 'and',
    '与': 'and',
    '及': 'and',
    '或': 'or',
    '但': 'but',
    '而': 'and',
    '中': 'in',
    '上': 'on',
    '下': 'under',
    '内': 'inside',
    '外': 'outside',
    '包含': 'containing',
    
    // 常用形容词
    '质量': 'quality',
    '好': 'good',
    '坏': 'bad',
    '大': 'big',
    '小': 'small',
    '长': 'long',
    '短': 'short',
    '新': 'new',
    '旧': 'old',
    '美': 'beautiful',
    '丑': 'ugly',
    '快': 'fast',
    '慢': 'slow',
    '强': 'strong',
    '弱': 'weak'
  };

  let translatedText = text;
  let wasTranslated = false;

  // 按长度排序，优先匹配更长的词组
  const sortedEntries = Object.entries(translations).sort((a, b) => b[0].length - a[0].length);

  // 进行关键词替换，优先处理复合词
  for (const [chinese, english] of sortedEntries) {
    if (targetLang === 'en' && translatedText.includes(chinese)) {
      translatedText = translatedText.replace(new RegExp(chinese, 'g'), english);
      wasTranslated = true;
    } else if (targetLang === 'zh' && translatedText.includes(english)) {
      translatedText = translatedText.replace(new RegExp(english, 'g'), chinese);
      wasTranslated = true;
    }
  }

  // 清理多余的空格和标点
  translatedText = translatedText
    .replace(/\s+/g, ' ')
    .replace(/,\s*/g, ', ')
    .replace(/\s*,/g, ',')
    .trim();

  return {
    translatedText,
    originalLang: wasTranslated ? (targetLang === 'en' ? 'zh' : 'en') : 'unknown'
  };
}

export async function POST(request: NextRequest) {
  try {
    const { text, targetLang = 'en' } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Invalid text parameter' },
        { status: 400 }
      );
    }

    // 检测是否包含中文
    const containsChinese = /[\u4e00-\u9fff]/.test(text);
    const hasEnglishWords = /[a-zA-Z]+/.test(text);
    const isPureEnglish = /^[a-zA-Z0-9\s\.,;:!?'"()[\]{}-]+$/.test(text.trim());

    // 如果已经是目标语言，直接返回
    if (targetLang === 'en' && isPureEnglish && !containsChinese) {
      return NextResponse.json({
        translatedText: text,
        originalLang: 'en'
      });
    }

    if (targetLang === 'zh' && containsChinese && !hasEnglishWords) {
      return NextResponse.json({
        translatedText: text,
        originalLang: 'zh'
      });
    }

    let result;
    
    try {
      // 优先使用百度翻译
      result = await translateWithBaidu(text, targetLang);
      console.log('使用百度翻译成功');
    } catch (baiduError) {
      console.warn('百度翻译失败，使用本地翻译:', baiduError);
      // 降级到本地翻译
      result = translateLocal(text, targetLang);
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}