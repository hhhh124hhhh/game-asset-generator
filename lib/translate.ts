// 检测文本是否包含中文字符
export function containsChinese(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

// 检测文本是否为纯英文
export function isEnglish(text: string): boolean {
  return /^[a-zA-Z0-9\s\.,;:!?'"()[\]{}-]+$/.test(text.trim());
}

// 服务端翻译函数 - 避免浏览器CORS问题
export async function translateTextServer(text: string, targetLang: 'en' | 'zh' = 'en'): Promise<{
  translatedText: string;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  try {
    // 如果文本为空，直接返回
    if (!text || text.trim() === '') {
      return {
        translatedText: text,
        originalLang: 'unknown',
        success: true
      };
    }

    // 如果已经是目标语言，直接返回
    if (targetLang === 'en' && isEnglish(text)) {
      return {
        translatedText: text,
        originalLang: 'en',
        success: true
      };
    }

    if (targetLang === 'zh' && containsChinese(text) && !isEnglish(text)) {
      return {
        translatedText: text,
        originalLang: 'zh',
        success: true
      };
    }

    // 调用服务端API进行翻译
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        targetLang
      })
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`);
    }

    const result = await response.json();
    return {
      translatedText: result.translatedText,
      originalLang: result.originalLang,
      success: true
    };

  } catch (error) {
    console.error('Translation error:', error);
    return {
      translatedText: text, // 翻译失败时返回原文
      originalLang: 'unknown',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown translation error'
    };
  }
}

// 客户端备用翻译函数 - 使用简单的关键词映射
export async function translateTextClient(text: string, targetLang: 'en' | 'zh' = 'en'): Promise<{
  translatedText: string;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  try {
    // 简单的中英文关键词映射
    const translations: Record<string, string> = {
      // 角色相关
      '角色': 'character',
      '人物': 'character', 
      '英雄': 'hero',
      '机器人': 'robot',
      '科幻': 'sci-fi',
      '激光眼': 'laser eyes',
      '高质量': 'high quality',
      '细节丰富': 'detailed',
      '8K分辨率': '8K resolution',
      '专业游戏素材': 'professional game asset',
      
      // 风格相关
      '像素': 'pixel art',
      '卡通': 'cartoon',
      '写实': 'realistic',
      '动漫': 'anime',
      '3D': '3D',
      '2D': '2D',
      
      // 姿势相关
      '站立': 'standing',
      '行走': 'walking',
      '奔跑': 'running',
      '跳跃': 'jumping',
      '攻击': 'attacking',
      '防御': 'defending'
    };

    let translatedText = text;
    let wasTranslated = false;

    // 进行简单的关键词替换
    for (const [chinese, english] of Object.entries(translations)) {
      if (targetLang === 'en' && text.includes(chinese)) {
        translatedText = translatedText.replace(new RegExp(chinese, 'g'), english);
        wasTranslated = true;
      } else if (targetLang === 'zh' && text.includes(english)) {
        translatedText = translatedText.replace(new RegExp(english, 'g'), chinese);
        wasTranslated = true;
      }
    }

    return {
      translatedText,
      originalLang: wasTranslated ? (targetLang === 'en' ? 'zh' : 'en') : 'unknown',
      success: true
    };

  } catch (error) {
    console.error('Client translation error:', error);
    return {
      translatedText: text,
      originalLang: 'unknown',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown client translation error'
    };
  }
}

// 翻译文本：优先使用服务端，失败时使用客户端备用方案
export async function translateText(text: string, targetLang: 'en' | 'zh' = 'en'): Promise<{
  translatedText: string;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  // 先尝试服务端翻译
  const serverResult = await translateTextServer(text, targetLang);
  if (serverResult.success) {
    return serverResult;
  }

  // 服务端失败时，使用客户端备用方案
  console.log('Server translation failed, using client fallback');
  return await translateTextClient(text, targetLang);
}

// 智能翻译：自动检测语言并翻译成英文
export async function smartTranslateToEnglish(text: string): Promise<{
  translatedText: string;
  wasTranslated: boolean;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  // 如果包含中文，翻译成英文
  if (containsChinese(text)) {
    const result = await translateText(text, 'en');
    return {
      ...result,
      wasTranslated: result.success && result.originalLang !== 'en'
    };
  }

  // 如果已经是英文，直接返回
  return {
    translatedText: text,
    wasTranslated: false,
    originalLang: 'en',
    success: true
  };
}

// 批量翻译多个提示词组件
export async function translatePromptComponents(components: {
  appearance?: string;
  equipment?: string;
  pose?: string;
  expression?: string;
  background?: string;
  style?: string;
  custom?: string;
}): Promise<typeof components> {
  const translatedComponents = { ...components };

  // 翻译各个组件
  for (const [key, value] of Object.entries(translatedComponents)) {
    if (value && value.trim()) {
      const result = await smartTranslateToEnglish(value);
      if (result.success) {
        translatedComponents[key as keyof typeof components] = result.translatedText;
      }
    }
  }

  return translatedComponents;
}

// AI提示词专用翻译：针对游戏资产生成优化
export async function translateForAI(text: string): Promise<{
  translatedText: string;
  wasTranslated: boolean;
  enhancement: string[];
  success: boolean;
  error?: string;
}> {
  try {
    // 首先进行基础翻译
    const baseResult = await smartTranslateToEnglish(text);
    
    if (!baseResult.success) {
      return {
        ...baseResult,
        enhancement: []
      };
    }

    let enhancedText = baseResult.translatedText;
    const enhancements: string[] = [];

    // 如果进行了翻译，添加AI优化的关键词
    if (baseResult.wasTranslated) {
      // 为游戏角色添加常用的高质量关键词
      if (text.includes('角色') || text.includes('人物') || text.includes('英雄')) {
        enhancements.push('game character', 'high quality', 'detailed', 'well-proportioned', 'anatomically correct');
      }

      // 为场景添加关键词
      if (text.includes('场景') || text.includes('背景') || text.includes('环境')) {
        enhancements.push('environment', 'landscape', 'atmospheric', 'well-composed');
      }

      // 为道具添加关键词
      if (text.includes('道具') || text.includes('武器') || text.includes('装备')) {
        enhancements.push('item', 'equipment', 'game asset', 'well-designed');
      }

      // 如果有增强词，添加到翻译结果中
      if (enhancements.length > 0) {
        enhancedText = `${enhancedText}, ${enhancements.join(', ')}`;
      }
    }

    // 添加负面提示词以避免变形问题
    const negativePrompts = [
      'deformed', 'distorted', 'disfigured', 'malformed', 'ugly', 
      'bad anatomy', 'poorly drawn', 'blurry', 'low quality', 'pixelated',
      'duplicate', 'morbid', 'mutilated', 'extra fingers', 'fewer fingers',
      'extra limbs', 'missing limbs', 'fused fingers', 'too many fingers',
      'long neck', 'bad proportions', 'warped', 'asymmetrical', 'unnatural'
    ];

    // 将负面提示词添加到结果中（用于AI模型处理）
    return {
      translatedText: enhancedText,
      wasTranslated: baseResult.wasTranslated,
      enhancement: [...enhancements, ...negativePrompts],
      success: true
    };

  } catch (error) {
    console.error('AI translation error:', error);
    return {
      translatedText: text,
      wasTranslated: false,
      enhancement: [],
      success: false,
      error: error instanceof Error ? error.message : 'Unknown AI translation error'
    };
  }
}