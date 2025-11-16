# RESTful API 文档

## 概述

游戏资源生成器提供了一套完整的 RESTful API，支持图像生成、提示词优化、翻译等功能。

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **认证方式**: API Key (计划中)
- **数据格式**: JSON
- **字符编码**: UTF-8

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": {
    // 具体数据内容
  },
  "message": "操作成功"
}
```

### 错误响应
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": "详细错误信息"
  }
}
```

## API 端点

### 1. 图像生成 API

#### POST /api/generate
生成图像资源

**请求体**:
```json
{
  "prompt": "游戏角色设计，勇者，像素风格",
  "service": "pollinations",
  "width": 512,
  "height": 512,
  "style": "pixel-art"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "imageUrl": "https://example.com/generated-image.png",
    "prompt": "优化后的提示词",
    "service": "pollinations",
    "generationTime": 2.5
  }
}
```

#### GET /api/services
获取可用的图像生成服务列表

**响应**:
```json
{
  "success": true,
  "data": {
    "services": [
      {
        "name": "pollinations",
        "displayName": "Pollinations",
        "status": "active",
        "features": ["text-to-image", "image-to-image"]
      },
      {
        "name": "dall-e",
        "displayName": "DALL-E",
        "status": "coming-soon",
        "features": ["text-to-image"]
      }
    ]
  }
}
```

### 2. 提示词优化 API

#### POST /api/optimize-prompt
优化图像生成提示词

**请求体**:
```json
{
  "prompt": "游戏角色",
  "style": "pixel-art",
  "target": "character"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "originalPrompt": "游戏角色",
    "optimizedPrompt": "8-bit像素风格游戏角色设计，勇者，经典RPG风格，细节丰富",
    "improvements": [
      "添加了风格描述",
      "增加了细节描述",
      "优化了关键词"
    ]
  }
}
```

### 3. 翻译 API

#### POST /api/translate
翻译文本内容

**请求体**:
```json
{
  "text": "游戏角色设计",
  "targetLanguage": "en"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "originalText": "游戏角色设计",
    "translatedText": "Game character design",
    "sourceLanguage": "zh",
    "targetLanguage": "en"
  }
}
```

## 错误代码

| 错误代码 | HTTP状态码 | 描述 |
|---------|-----------|------|
| INVALID_REQUEST | 400 | 请求参数无效 |
| UNAUTHORIZED | 401 | 未授权访问 |
| SERVICE_UNAVAILABLE | 503 | 服务不可用 |
| RATE_LIMIT_EXCEEDED | 429 | 请求频率超限 |
| INTERNAL_ERROR | 500 | 服务器内部错误 |

## 使用示例

### JavaScript/TypeScript
```typescript
async function generateImage(prompt: string) {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      service: 'pollinations',
      width: 512,
      height: 512
    })
  });
  
  const result = await response.json();
  return result.data.imageUrl;
}
```

### Python
```python
import requests

def generate_image(prompt):
    response = requests.post('http://localhost:3000/api/generate', json={
        'prompt': prompt,
        'service': 'pollinations',
        'width': 512,
        'height': 512
    })
    
    result = response.json()
    return result['data']['imageUrl']
```

## 限制说明

1. **请求频率**: 当前无限制，生产环境将实施频率限制
2. **图像尺寸**: 支持的尺寸范围 64x64 到 2048x2048
3. **文件格式**: 输出格式为 PNG/JPEG
4. **并发限制**: 当前支持最多 10 个并发请求

## 更新日志

### v1.0.0 (2024-11-16)
- 初始版本发布
- 支持基础的图像生成功能
- 集成 Pollinations 服务
- 提供提示词优化功能

---

**注意**: 此API文档仍在开发中，部分功能可能尚未实现。请关注 [更新日志](../../CHANGELOG.md) 获取最新信息。