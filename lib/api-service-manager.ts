// API服务配置和切换管理
export type ApiServiceType = 'pollinations' | 'aliyun' | 'iflytek' | 'volcengine';
export type TranslateServiceType = 'baidu' | 'local';

export interface ApiConfig {
  imageService: ApiServiceType;
  translateService: TranslateServiceType;
}

class ApiServiceManager {
  private config: ApiConfig = {
    imageService: process.env.PREFERRED_IMAGE_SERVICE as ApiServiceType || 'pollinations',
    translateService: process.env.PREFERRED_TRANSLATE_SERVICE as TranslateServiceType || 'local'
  };

  // 获取当前配置
  getConfig(): ApiConfig {
    return { ...this.config };
  }

  // 设置图片生成服务
  setImageService(service: ApiServiceType) {
    this.config.imageService = service;
    this.saveConfig();
  }

  // 设置翻译服务
  setTranslateService(service: TranslateServiceType) {
    this.config.translateService = service;
    this.saveConfig();
  }

  // 设置完整配置
  setConfig(config: Partial<ApiConfig>) {
    this.config = { ...this.config, ...config };
    this.saveConfig();
  }

  // 保存配置到localStorage
  private saveConfig() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('api-service-config', JSON.stringify(this.config));
    }
  }

  // 从localStorage加载配置
  loadConfig() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('api-service-config');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          this.config = { ...this.config, ...parsed };
        } catch (error) {
          console.error('加载API配置失败:', error);
        }
      }
    }
  }

  // 获取可用的图片生成服务列表
  getAvailableImageServices(): Array<{ value: ApiServiceType; label: string; description: string; available: boolean }> {
    return [
      {
        value: 'pollinations',
        label: 'Pollinations',
        description: '国外AI图片生成服务，需要VPN访问',
        available: true
      },
      {
        value: 'aliyun',
        label: '通义万相',
        description: '阿里云AI图片生成，国内访问',
        available: !!process.env.ALIYUN_WANXIANG_API_KEY
      },
      {
        value: 'volcengine',
        label: '豆包生图4.0',
        description: '火山引擎豆包Seedream 4.0，世界最强图像生成模型',
        available: !!process.env.VOLCENGINE_API_KEY
      },
      {
        value: 'iflytek',
        label: '讯飞星火',
        description: '科大讯飞AI图片生成，国内访问',
        available: false // 暂未实现
      }
    ];
  }

  // 获取可用的翻译服务列表
  getAvailableTranslateServices(): Array<{ value: TranslateServiceType; label: string; description: string; available: boolean }> {
    return [
      {
        value: 'baidu',
        label: '百度翻译',
        description: '百度翻译API，需要配置密钥',
        available: !!(process.env.BAIDU_TRANSLATE_APP_ID && process.env.BAIDU_TRANSLATE_SECRET_KEY)
      },
      {
        value: 'local',
        label: '本地翻译',
        description: '内置词典翻译，无需网络',
        available: true
      }
    ];
  }

  // 检查服务可用性（增强版）
  async checkServiceAvailability(service: ApiServiceType | TranslateServiceType): Promise<boolean> {
    try {
      switch (service) {
        case 'pollinations':
          // 使用后端代理检查Pollinations
          const pollinationsResponse = await fetch('/api/generate/pollinations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: 'test',
              width: 64,
              height: 64,
              test: true // 标记为测试请求
            })
          })
          return pollinationsResponse.ok
        
        case 'aliyun':
          return !!process.env.ALIYUN_WANXIANG_API_KEY;
        
        case 'volcengine':
          return !!process.env.VOLCENGINE_API_KEY;
        
        case 'baidu':
          return !!(process.env.BAIDU_TRANSLATE_APP_ID && process.env.BAIDU_TRANSLATE_SECRET_KEY);
        
        case 'local':
          return true;
        
        default:
          return false;
      }
    } catch (error) {
      console.error(`检查服务 ${service} 可用性失败:`, error);
      return false;
    }
  }

  // 检查网络连接状态
  async checkNetworkStatus(): Promise<{
    status: 'good' | 'limited' | 'poor'
    details: any
    recommendations: string[]
  }> {
    try {
      const response = await fetch('/api/check-network')
      const data = await response.json()
      
      const successRate = data.summary.success / data.summary.total
      
      let status: 'good' | 'limited' | 'poor'
      if (successRate >= 0.8) {
        status = 'good'
      } else if (successRate >= 0.4) {
        status = 'limited'
      } else {
        status = 'poor'
      }
      
      return {
        status,
        details: data,
        recommendations: data.summary.recommendation
      }
    } catch (error) {
      console.error('检查网络状态失败:', error)
      return {
        status: 'poor',
        details: { error: error instanceof Error ? error.message : '未知错误' },
        recommendations: ['无法检查网络状态，请检查本地服务器是否运行']
      }
    }
  }

  // 智能服务降级策略 - 获取下一个可用的图片生成服务
  async getFallbackImageService(currentService?: ApiServiceType): Promise<ApiServiceType> {
    const services: ApiServiceType[] = ['volcengine', 'aliyun', 'pollinations'];
    
    // 如果指定了当前服务，从它之后开始查找
    if (currentService) {
      const currentIndex = services.indexOf(currentService);
      if (currentIndex > -1) {
        services.push(...services.splice(0, currentIndex + 1));
      }
    }
    
    for (const service of services) {
      const isAvailable = await this.checkServiceAvailability(service);
      if (isAvailable) {
        console.log(`找到可用的降级服务: ${service}`);
        return service;
      }
    }
    
    console.warn('所有图片生成服务都不可用，使用默认服务');
    return 'pollinations'; // 最后的备用选项
  }

  // 自动切换到可用的图片生成服务
  async switchToAvailableImageService(): Promise<ApiServiceType> {
    const currentService = this.config.imageService;
    const isCurrentAvailable = await this.checkServiceAvailability(currentService);
    
    if (isCurrentAvailable) {
      return currentService;
    }
    
    console.warn(`当前服务 ${currentService} 不可用，尝试切换到其他服务`);
    const fallbackService = await this.getFallbackImageService(currentService);
    this.setImageService(fallbackService);
    
    return fallbackService;
  }
}

// 创建单例实例
export const apiServiceManager = new ApiServiceManager();

// 初始化时加载配置
if (typeof window !== 'undefined') {
  apiServiceManager.loadConfig();
}

// 获取当前图片生成服务URL构建函数
export function getImageServiceUrl(params: any): string {
  const config = apiServiceManager.getConfig();
  
  switch (config.imageService) {
    case 'pollinations':
      return buildPollinationsUrl(params);
    
    case 'aliyun':
      // 通义万相需要异步调用，这里返回占位符
      return '/api/generate/aliyun';
    
    case 'volcengine':
      // 火山引擎需要异步调用，这里返回占位符
      return '/api/generate/volcengine';
    
    default:
      return buildPollinationsUrl(params);
  }
}

// Pollinations URL构建函数
function buildPollinationsUrl(params: any): string {
  const baseUrl = 'https://pollinations.ai/p/';
  const prompt = encodeURIComponent(params.prompt);
  const width = params.width || 768;
  const height = params.height || 768;
  const model = params.model || 'flux';
  const seed = params.seed || Math.floor(Math.random() * 1000000);
  
  return `${baseUrl}${prompt}?width=${width}&height=${height}&model=${model}&seed=${seed}`;
}