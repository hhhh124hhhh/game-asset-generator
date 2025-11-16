// 百度翻译API服务
export interface BaiduTranslateConfig {
  appId: string;
  secretKey: string;
}

export interface BaiduTranslateResult {
  from?: string;
  to?: string;
  trans_result?: Array<{
    src: string;
    dst: string;
  }>;
  error_code?: string;
  error_msg?: string;
}

class BaiduTranslateService {
  private config: BaiduTranslateConfig | null = null;
  private baseUrl = 'https://fanyi-api.baidu.com/api/trans/vip/translate';

  // 设置配置
  setConfig(config: BaiduTranslateConfig) {
    this.config = config;
  }

  // 检查是否已配置
  isConfigured(): boolean {
    return this.config !== null;
  }

  // 生成签名
  private generateSign(query: string, salt: string): string {
    if (!this.config) {
      throw new Error('百度翻译API未配置');
    }

    const crypto = require('crypto');
    const str = this.config.appId + query + salt + this.config.secretKey;
    return crypto.createHash('md5').update(str).digest('hex');
  }

  // 翻译文本
  async translate(text: string, from: string = 'auto', to: string = 'en'): Promise<string> {
    if (!this.config) {
      throw new Error('百度翻译API未配置，请先设置appId和secretKey');
    }

    if (!text || text.trim() === '') {
      return text;
    }

    const salt = Date.now().toString();
    const sign = this.generateSign(text, salt);

    const params = new URLSearchParams({
      q: text,
      from,
      to,
      appid: this.config.appId,
      salt,
      sign
    });

    try {
      const response = await fetch(`${this.baseUrl}?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`百度翻译API请求失败: ${response.status} ${response.statusText}`);
      }

      const data: BaiduTranslateResult = await response.json();

      if (data.error_code) {
        throw new Error(`百度翻译API错误: ${data.error_msg || data.error_code}`);
      }

      if (!data.trans_result || data.trans_result.length === 0) {
        throw new Error('百度翻译API返回空结果');
      }

      return data.trans_result.map(item => item.dst).join('');
    } catch (error) {
      console.error('百度翻译失败:', error);
      throw error;
    }
  }

  // 批量翻译（处理长文本）
  async translateBatch(texts: string[], from: string = 'auto', to: string = 'en'): Promise<string[]> {
    const results: string[] = [];
    
    for (const text of texts) {
      try {
        const translated = await this.translate(text, from, to);
        results.push(translated);
      } catch (error) {
        console.error(`翻译失败: "${text}"`, error);
        results.push(text); // 失败时返回原文
      }
    }
    
    return results;
  }
}

// 创建单例实例
export const baiduTranslateService = new BaiduTranslateService();

// 默认配置（需要在环境变量中设置实际值）
export const defaultBaiduConfig: BaiduTranslateConfig = {
  appId: process.env.BAIDU_TRANSLATE_APP_ID || '',
  secretKey: process.env.BAIDU_TRANSLATE_SECRET_KEY || ''
};

// 初始化百度翻译服务
export function initBaiduTranslate(config?: BaiduTranslateConfig): boolean {
  const configToUse = config || defaultBaiduConfig;
  
  if (!configToUse.appId || !configToUse.secretKey) {
    console.warn('百度翻译API配置不完整，将使用本地翻译方案');
    return false;
  }
  
  baiduTranslateService.setConfig(configToUse);
  console.log('百度翻译API已初始化');
  return true;
}