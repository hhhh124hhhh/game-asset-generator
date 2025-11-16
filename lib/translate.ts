// 检测文本是否包含中文字符
export function containsChinese(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

// 检测文本是否为纯英文
export function isEnglish(text: string): boolean {
  return /^[a-zA-Z0-9\s\.,;:!?'"()\[\]{}-]+$/.test(text.trim());
}

/**
 * 带超时的fetch请求
 */
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout: number = 5000): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    clearTimeout(timeoutId)
    return response
  } catch (error) {
    clearTimeout(timeoutId)
    throw error
  }
}

// 免费翻译API实现 - 使用LibreTranslate
export async function translateWithLibre(text: string, targetLang: 'en' | 'zh' = 'en'): Promise<{
  translatedText: string;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  try {
    // 检查文本是否为空
    if (!text || text.trim() === '') {
      return {
        translatedText: text,
        originalLang: 'unknown',
        success: true
      };
    }

    // 检测语言
    const isChineseText = containsChinese(text);
    const isEnglishText = isEnglish(text);
    
    // 如果已经是目标语言，直接返回
    if ((targetLang === 'en' && isEnglishText) || (targetLang === 'zh' && isChineseText && !isEnglishText)) {
      return {
        translatedText: text,
        originalLang: isEnglishText ? 'en' : 'zh',
        success: true
      };
    }

    // 使用免费的LibreTranslate实例
    const libreTranslateUrl = 'https://libretranslate.de/translate'; // 免费公共实例
    
    const response = await fetch(libreTranslateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        source: 'auto',
        target: targetLang,
        format: 'text'
      })
    });

    if (!response.ok) {
      throw new Error(`LibreTranslate API error: ${response.status}`);
    }

    const result = await response.json();
    
    return {
      translatedText: result.translatedText || text,
      originalLang: result.detected_language || 'auto',
      success: true
    };

  } catch (error) {
    console.error('LibreTranslate error:', error);
    
    // 如果免费API失败，使用客户端备用方案
    console.log('LibreTranslate failed, using client fallback');
    return await translateTextClient(text, targetLang);
  }
}

// 免费Google Translate API实现（通过代理）
export async function translateWithGoogle(text: string, targetLang: 'en' | 'zh' = 'en'): Promise<{
  translatedText: string;
  originalLang: string;
  success: boolean;
  error?: string;
}> {
  try {
    // 检查文本是否为空
    if (!text || text.trim() === '') {
      return {
        translatedText: text,
        originalLang: 'unknown',
        success: true
      };
    }

    // 检测语言
    const isChineseText = containsChinese(text);
    const isEnglishText = isEnglish(text);
    
    // 如果已经是目标语言，直接返回
    if ((targetLang === 'en' && isEnglishText) || (targetLang === 'zh' && isChineseText && !isEnglishText)) {
      return {
        translatedText: text,
        originalLang: isEnglishText ? 'en' : 'zh',
        success: true
      };
    }

    // 使用免费的Google Translate API代理
    const googleTranslateUrl = 'https://translate.googleapis.com/translate_a/single';
    
    const sourceLang = isChineseText ? 'zh' : 'en';
    
    const response = await fetchWithTimeout(`${googleTranslateUrl}?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`, {}, 5000);
    
    if (!response.ok) {
      throw new Error(`Google Translate API error: ${response.status}`);
    }

    const result = await response.json();
    
    // 提取翻译结果
    let translatedText = '';
    if (result && result[0] && Array.isArray(result[0])) {
      translatedText = result[0].map((item: any) => item[0]).join('');
    }
    
    return {
      translatedText: translatedText || text,
      originalLang: sourceLang,
      success: true
    };

  } catch (error) {
    console.error('Google Translate error:', error);
    
    // 如果Google API失败，使用LibreTranslate
    console.log('Google Translate failed, trying LibreTranslate');
    return await translateWithLibre(text, targetLang);
  }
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

    // 优先使用免费翻译API
    console.log('🌐 尝试免费翻译API...');
    
    // 先尝试Google Translate
    const googleResult = await translateWithGoogle(text, targetLang);
    if (googleResult.success) {
      console.log('✅ Google Translate成功');
      return googleResult;
    }

    // Google失败，尝试LibreTranslate
    const libreResult = await translateWithLibre(text, targetLang);
    if (libreResult.success) {
      console.log('✅ LibreTranslate成功');
      return libreResult;
    }

    // 所有免费API都失败，尝试服务端API
    console.log('🔄 免费API失败，尝试服务端API...');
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
    console.log('🔄 开始AI专用翻译...')
    console.log('📝 输入文本:', text)
    
    const originalText = text;
    let finalText = text;
    let wasTranslated = false;
    let fallbackUsed = false;
    
    // 如果包含中文，必须翻译成英文
    if (containsChinese(text)) {
      console.log('🔍 检测到中文，强制翻译为英文...');
      wasTranslated = true;
      
      try {
        // 尝试服务器端翻译
        const result = await translateTextServer(text, 'en');
        
        if (result.success && !containsChinese(result.translatedText)) {
          finalText = result.translatedText;
          console.log('✅ 服务器端翻译成功:', finalText);
        } else {
          console.warn('⚠️ 服务器端翻译结果仍包含中文或失败，使用清理策略');
          fallbackUsed = true;
          throw new Error('Server translation failed or contains Chinese');
        }
      } catch (error) {
        console.warn('⚠️ 服务器端翻译失败，使用清理策略:', error);
        fallbackUsed = true;
        
        // 降级策略：直接清理中文内容，不再尝试其他翻译
        const cleanedText = text.replace(/[\u4e00-\u9fff]/g, '').replace(/\s+/g, ' ').trim();
        
        if (cleanedText) {
          finalText = cleanedText;
          console.log('🧹 清理后的文本:', finalText);
        } else {
          console.warn('⚠️ 清理后无有效内容，使用默认英文提示词');
          finalText = 'game character';
        }
      }
    } else {
      console.log('🎯 文本已是英文，跳过翻译');
    }

    // 最终验证：确保返回的文本是纯英文
    if (containsChinese(finalText)) {
      console.warn('❌ 翻译后仍包含中文，强制清理');
      finalText = finalText.replace(/[\u4e00-\u9fff]/g, '').trim();
      console.log('🧹 强制清理中文内容:', finalText);
    }

    // 确保文本不为空
    if (!finalText || finalText.trim() === '') {
      finalText = 'game character'; // 默认英文提示词
      console.log('🔄 使用默认英文提示词');
    }

    let enhancedText = finalText;
    const enhancements: string[] = [];

    // 如果进行了翻译，添加AI优化的关键词
    if (wasTranslated) {
      console.log('✅ 翻译成功，添加AI优化...');
      
      // 智能检测内容类型并添加对应关键词
      const contentAnalysis = analyzeContentForEnhancement(originalText);
      
      // 为游戏角色添加常用的高质量关键词
      if (contentAnalysis.isCharacter) {
        const characterEnhancements = [
          'game character', 'high quality', 'detailed', 'well-proportioned', 
          'anatomically correct', 'clear features', 'defined silhouette'
        ];
        enhancements.push(...characterEnhancements);
        console.log('👤 检测到角色内容，添加角色优化词');
      }

      // 为场景添加关键词
      if (contentAnalysis.isEnvironment) {
        const environmentEnhancements = [
          'environment', 'landscape', 'atmospheric', 'well-composed',
          'detailed background', 'immersive', 'game environment'
        ];
        enhancements.push(...environmentEnhancements);
        console.log('🏞️ 检测到场景内容，添加环境优化词');
      }

      // 为道具添加关键词
      if (contentAnalysis.isItem) {
        const itemEnhancements = [
          'item', 'equipment', 'game asset', 'well-designed',
          'detailed texture', 'recognizable shape', 'game-ready'
        ];
        enhancements.push(...itemEnhancements);
        console.log('⚔️ 检测到道具内容，添加道具优化词');
      }

      // 为UI元素添加关键词
      if (contentAnalysis.isUI) {
        const uiEnhancements = [
          'UI element', 'interface design', 'clear iconography', 
          'readable graphics', 'well-designed icon', 'user interface'
        ];
        enhancements.push(...uiEnhancements);
        console.log('🖼️ 检测到UI内容，添加UI优化词');
      }

      // 检测艺术风格并添加对应关键词
      if (contentAnalysis.detectedStyle) {
        const styleEnhancements = getStyleEnhancements(contentAnalysis.detectedStyle);
        enhancements.push(...styleEnhancements);
        console.log('🎨 检测到艺术风格:', contentAnalysis.detectedStyle);
      }

      // 如果有增强词，添加到翻译结果中
      if (enhancements.length > 0) {
        enhancedText = `${enhancedText}, ${enhancements.join(', ')}`;
        console.log('🚀 最终增强词:', enhancements.join(', '));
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

    // 最终验证：确保返回的文本是纯英文
    if (containsChinese(enhancedText)) {
      console.warn('⚠️ 增强后仍包含中文，强制清理');
      enhancedText = enhancedText.replace(/[\u4e00-\u9fff]/g, '').trim();
    }

    const result = {
      translatedText: enhancedText,
      wasTranslated: wasTranslated,
      enhancement: [...enhancements, ...negativePrompts],
      success: true
    };
    
    console.log('✨ AI翻译完成:', {
      wasTranslated: result.wasTranslated,
      fallbackUsed: fallbackUsed,
      enhancementCount: enhancements.length,
      negativePromptCount: negativePrompts.length,
      finalLength: enhancedText.length,
      isEnglish: !containsChinese(enhancedText)
    });
    
    return result;

  } catch (error) {
    console.error('❌ AI翻译错误:', error);
    
    // 降级策略：即使出错也要返回可用的结果
    const fallbackText = containsChinese(text) 
      ? text.replace(/[\u4e00-\u9fff]/g, '').trim() || 'game character'
      : text;
    
    return {
      translatedText: fallbackText,
      wasTranslated: false,
      enhancement: [],
      success: false,
      error: error instanceof Error ? error.message : 'Unknown AI translation error'
    };
  }
}

/**
 * 分析文本内容类型，用于智能增强
 */
function analyzeContentForEnhancement(text: string): {
  isCharacter: boolean;
  isEnvironment: boolean;
  isItem: boolean;
  isUI: boolean;
  detectedStyle?: string;
} {
  const lowerText = text.toLowerCase();
  
  // 角色相关关键词
  const characterKeywords = ['角色', '人物', '英雄', '战士', '法师', '精灵', '机器人', 'character', 'hero', 'warrior', 'person', 'human'];
  
  // 环境相关关键词
  const environmentKeywords = ['场景', '背景', '环境', '森林', '城堡', '城市', 'environment', 'background', 'scene', 'landscape', 'forest'];
  
  // 道具相关关键词
  const itemKeywords = ['道具', '武器', '装备', '物品', '剑', '法杖', 'item', 'weapon', 'equipment', 'sword', 'tool'];
  
  // UI相关关键词
  const uiKeywords = ['按钮', '界面', '图标', '徽章', 'ui', 'button', 'icon', 'interface', 'badge'];
  
  // 风格关键词
  const styleMap: Record<string, string[]> = {
    'pixel': ['像素', 'pixel', '8bit', '16bit'],
    'cartoon': ['卡通', 'cartoon', 'anime', 'animated'],
    'realistic': ['写实', 'realistic', 'photorealistic', 'real'],
    'fantasy': ['奇幻', 'fantasy', 'magic', 'magical'],
    'scifi': ['科幻', 'sci-fi', 'future', 'futuristic']
  };
  
  let detectedStyle: string | undefined;
  for (const [style, keywords] of Object.entries(styleMap)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      detectedStyle = style;
      break;
    }
  }
  
  return {
    isCharacter: characterKeywords.some(keyword => lowerText.includes(keyword)),
    isEnvironment: environmentKeywords.some(keyword => lowerText.includes(keyword)),
    isItem: itemKeywords.some(keyword => lowerText.includes(keyword)),
    isUI: uiKeywords.some(keyword => lowerText.includes(keyword)),
    detectedStyle
  };
}

/**
 * 根据检测到的风格获取增强关键词
 */
function getStyleEnhancements(style: string): string[] {
  const styleEnhancements: Record<string, string[]> = {
    'pixel': ['pixel art style', 'retro gaming', 'limited color palette', 'sprite design'],
    'cartoon': ['cartoon style', 'bright colors', 'clean lines', 'stylized design'],
    'realistic': ['realistic style', 'photorealistic', 'high detail', 'natural lighting'],
    'fantasy': ['fantasy style', 'magical elements', 'mystical atmosphere', 'enchanted'],
    'scifi': ['sci-fi style', 'futuristic', 'high tech', 'advanced technology']
  };
  
  return styleEnhancements[style] || [];
}