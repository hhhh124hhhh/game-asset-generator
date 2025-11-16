// 通义万相AI图片生成API服务
export interface AliyunWanxiangConfig {
  apiKey: string;
  apiSecret: string;
}

export interface WanxiangGenerationParams {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  style?: string;
}

export interface WanxiangGenerationResult {
  success: boolean;
  imageUrl?: string;
  taskId?: string;
  error?: string;
}

class AliyunWanxiangService {
  private config: AliyunWanxiangConfig | null = null;
  private baseUrl = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis';

  // 设置配置
  setConfig(config: AliyunWanxiangConfig) {
    this.config = config;
  }

  // 检查是否已配置
  isConfigured(): boolean {
    return this.config !== null;
  }

  // 生成图片
  async generateImage(params: WanxiangGenerationParams): Promise<WanxiangGenerationResult> {
    if (!this.config) {
      throw new Error('通义万相API未配置');
    }

    const requestBody = {
      model: 'wanx-v1',
      input: {
        prompt: params.prompt,
        negative_prompt: params.negativePrompt || 'low quality, blurry, distorted',
        size: `${params.width || 768}*${params.height || 768}`,
        n: 1,
        seed: params.seed || Math.floor(Math.random() * 1000000),
        steps: params.steps || 50,
        style: params.style || '<auto>'
      }
    };

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`通义万相API请求失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (data.code && data.code !== '200') {
        throw new Error(`通义万相API错误: ${data.message || data.code}`);
      }

      // 检查是否为异步任务
      if (data.output?.task_id) {
        return {
          success: true,
          taskId: data.output.task_id
        };
      }

      // 直接返回图片URL
      if (data.output?.results?.[0]?.url) {
        return {
          success: true,
          imageUrl: data.output.results[0].url
        };
      }

      throw new Error('通义万相API返回格式异常');
    } catch (error) {
      console.error('通义万相生成失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  // 查询异步任务结果
  async getTaskResult(taskId: string): Promise<WanxiangGenerationResult> {
    if (!this.config) {
      throw new Error('通义万相API未配置');
    }

    const queryUrl = `https://dashscope.aliyuncs.com/api/v1/tasks/${taskId}`;

    try {
      const response = await fetch(queryUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`查询任务状态失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (data.task_status === 'SUCCEEDED' && data.results?.[0]?.url) {
        return {
          success: true,
          imageUrl: data.results[0].url
        };
      } else if (data.task_status === 'FAILED') {
        return {
          success: false,
          error: data.message || '任务执行失败'
        };
      } else {
        // 仍在处理中
        return {
          success: true,
          taskId: taskId
        };
      }
    } catch (error) {
      console.error('查询任务结果失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '查询失败'
      };
    }
  }

  // 轮询任务结果直到完成
  async waitForCompletion(taskId: string, maxAttempts: number = 30, interval: number = 2000): Promise<WanxiangGenerationResult> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const result = await this.getTaskResult(taskId);
      
      if (result.success && result.imageUrl) {
        return result;
      }
      
      if (!result.success) {
        return result;
      }
      
      // 等待后重试
      await new Promise(resolve => setTimeout(resolve, interval));
    }
    
    return {
      success: false,
      error: '任务超时'
    };
  }
}

// 创建单例实例
export const aliyunWanxiangService = new AliyunWanxiangService();

// 默认配置
export const defaultAliyunConfig: AliyunWanxiangConfig = {
  apiKey: process.env.ALIYUN_WANXIANG_API_KEY || '',
  apiSecret: process.env.ALIYUN_WANXIANG_API_SECRET || ''
};

// 初始化通义万相服务
export function initAliyunWanxiang(config?: AliyunWanxiangConfig): boolean {
  const configToUse = config || defaultAliyunConfig;
  
  if (!configToUse.apiKey) {
    console.warn('通义万相API配置不完整');
    return false;
  }
  
  aliyunWanxiangService.setConfig(configToUse);
  console.log('通义万相API已初始化');
  return true;
}