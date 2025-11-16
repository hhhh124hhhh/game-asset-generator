# Pollinations.ai API 端点使用文档

## 概述

Pollinations.ai 是一个开源的生成式AI平台，提供免费的文本和图像生成API，注重隐私保护和匿名使用。本文档将详细介绍 `https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden` 这样的API端点的使用方法。

## 核心API端点

### 图像生成API

#### 基础端点
```
https://image.pollinations.ai/prompt/{prompt}
```

#### 替代端点
```
https://pollinations.ai/p/{prompt}
```

## 端点参数详解

### 必需参数
- **prompt** (URL编码文本): 用于生成图像的文本描述
  - 示例: `conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden`

### 可选参数

| 参数名 | 类型 | 描述 | 默认值 |
|--------|------|------|--------|
| model | 文本 | 使用的AI模型 | `flux` |
| width | 整数 | 生成图像的宽度(像素) | 1024 |
| height | 整数 | 生成图像的高度(像素) | 1024 |
| seed | 整数 | 用于可重现结果的随机种子 | - |
| nologo | 布尔 | 禁用Pollinations标志覆盖(需注册用户) | `false` |
| private | 布尔 | 防止图像出现在公共信息流中 | `false` |
| enhance | 布尔 | 使用LLM增强提示以获得更多细节 | `false` |
| safe | 布尔 | 启用严格的NSFW过滤(检测到时抛出错误) | `false` |
| transparent | 布尔 | 生成透明背景图像(仅限gptimage模型) | `false` |
| referrer | 文本 | 推荐人URL/标识符 | - |
| image | URL | 用于图像到图像生成/编辑的输入图像URL(kontext和gptimage) | - |

## 使用示例

### 基础图像生成
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden
```

### 带自定义参数的图像生成
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?width=2000&height=500&nologo=true&seed=12345
```

### 使用特定模型生成图像
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?model=sdxl
```

### 生成私有图像(不显示在公共信息流中)
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?private=true
```

### 生成透明背景图像(仅限gptimage模型)
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?model=gptimage&transparent=true
```

## 支持的图像模型

可以通过 `/models` 端点获取可用模型列表:
```
https://image.pollinations.ai/models
```

常用模型包括:
- `flux` (默认)
- `sdxl`
- `stable-diffusion-xl-1024-v1-0`
- `dall-e-3`
- `gptimage` (支持透明背景)

## 认证方式

### 推荐人认证(前端应用)
在URL中添加referrer参数:
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?referrer=mywebapp.com
```

### API密钥认证(后端服务)
在请求头中添加Authorization:
```
Authorization: Bearer YOUR_TOKEN
```

### 查询参数认证
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?token=YOUR_TOKEN
```

## 代码示例

### Python (requests库)
```python
import requests
import urllib.parse

prompt = "conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden"
params = {
    "width": 2000,
    "height": 500,
    "seed": 12345,
    "model": "flux",
    "nologo": "true"  # 需要注册的推荐人或令牌
}

encoded_prompt = urllib.parse.quote(prompt)
url = f"https://pollinations.ai/p/{encoded_prompt}"

try:
    response = requests.get(url, params=params, timeout=300)
    response.raise_for_status()  # 检查响应状态码

    with open('generated_image.jpg', 'wb') as f:
        f.write(response.content)
    print("图像已保存为 generated_image.jpg")

except requests.exceptions.RequestException as e:
    print(f"获取图像时出错: {e}")
```

### JavaScript (fetch API)
```javascript
const prompt = "conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden";
const params = new URLSearchParams({
    width: "2000",
    height: "500",
    seed: "12345",
    model: "flux",
    nologo: "true"  // 需要注册的推荐人或令牌
});

const url = `https://pollinations.ai/p/${encodeURIComponent(prompt)}?${params.toString()}`;

fetch(url)
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP错误! 状态: ${response.status}`);
        }
        return response.blob();
    })
    .then(blob => {
        const imageUrl = URL.createObjectURL(blob);
        const img = document.createElement('img');
        img.src = imageUrl;
        document.body.appendChild(img);
    })
    .catch(error => console.error('获取图像时出错:', error));
```

### cURL
```bash
# 基础提示，保存到文件
curl -o sunset.jpg "https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden"

# 带参数
curl -o image_large.jpg "https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?width=2000&height=500&seed=42&model=flux"

# 透明背景(仅限gptimage模型)
curl -o logo_transparent.png "https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?model=gptimage&transparent=true"
```

## 高级用法

### 图像到图像生成
使用kontext或gptimage模型进行图像到图像生成:
```
https://pollinations.ai/p/bake_a_cake_from_this_logo?model=kontext&image=https://example.com/input-image.jpg
```

### 提示增强
使用LLM增强提示以获得更多细节:
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?enhance=true
```

## 速率限制

- 匿名用户: 每IP每秒1个并发请求，每5秒间隔
- 注册用户: 更高速率限制
- 高级用户: 最高速率限制

详细层级信息请参考官方文档中的"层级与速率限制"部分。

## 错误处理

常见错误代码:
- `400`: 错误请求(如无效参数)
- `401`: 未授权(无效令牌)
- `429`: 请求过多(超过速率限制)
- `500`: 内部服务器错误

## 最佳实践

1. **URL编码提示**: 确保对提示文本进行适当的URL编码
2. **设置合理的超时**: 图像生成可能需要较长时间，建议设置至少300秒的超时
3. **缓存结果**: 对于相同的提示和参数，API会返回缓存的结果
4. **使用种子进行可重现性**: 设置seed参数以获得可重现的图像
5. **选择合适的模型**: 根据需求选择最适合的模型，不同模型有不同的特点和性能

## JSON API替代方案

对于更复杂的请求，可以使用JSON端点:
```
https://pollinations-json.deno.dev/openai
```

参数:
- `prompt` (必需): 图像生成的文本提示
- `model` (可选): 使用的OpenAI模型(如'dall-e-3')
- `n` (可选): 生成的图像数量
- `size` (可选): 生成图像的尺寸(如'1024x1024')
- `quality` (可选): 生成图像的质量('standard'或'hd')
- `style` (可选): 生成图像的风格('vivid'或'natural')
- `response_format` (可选): 响应格式('url'或'b64_json')
- `user` (可选): 代表最终用户的唯一标识符

## 总结

Pollinations.ai API提供了简单易用的图像生成服务，通过基本的HTTP GET请求即可生成高质量图像。开发者可以通过添加各种参数来控制生成过程，包括模型选择、图像尺寸、种子值等。对于前端应用，推荐使用推荐人认证;对于后端服务，可以使用API密钥认证以获得更高的速率限制。

该API特别适合需要集成AI图像生成功能的应用程序，无需复杂的配置即可开始使用。