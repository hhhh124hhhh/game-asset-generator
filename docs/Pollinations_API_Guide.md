# Pollinations.ai API 核心使用指南

## 概述

Pollinations.ai 是一个免费的AI图像生成服务，无需API密钥即可使用。

## 基础使用

### 生成图像的两种方式：

1. **简单方式**
   ```
   https://pollinations.ai/p/你的描述
   ```

2. **完整方式**
   ```
   https://image.pollinations.ai/prompt/你的描述
   ```

### 示例
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden
```

## 可用参数

| 参数 | 说明 | 示例 |
|------|------|------|
| width | 图像宽度 | `width=1024` |
| height | 图像高度 | `height=768` |
| model | AI模型 | `model=flux` |
| seed | 随机种子 | `seed=12345` |
| private | 私有生成 | `private=true` |
| enhance | 增强提示 | `enhance=true` |

### 完整示例
```
https://pollinations.ai/p/conceptual_isometric_world_of_pollinations_ai_surreal_hyperrealistic_digital_garden?width=1024&height=768&seed=12345
```

## 可用模型

通过 `https://image.pollinations.ai/models` 获取：
- `flux` (默认)
- `turbo`
- `gptimage` (支持透明背景)

## 代码示例

### Python
```python
import requests

prompt = "你的图像描述"
url = f"https://pollinations.ai/p/{prompt}"
response = requests.get(url)

with open('image.jpg', 'wb') as f:
    f.write(response.content)
```

### JavaScript
```javascript
const prompt = "你的图像描述";
const url = `https://pollinations.ai/p/${prompt}`;

fetch(url)
    .then(response => response.blob())
    .then(blob => {
        const img = new Image();
        img.src = URL.createObjectURL(blob);
        document.body.appendChild(img);
    });
```

## 特殊功能

### 透明背景
```
https://pollinations.ai/p/你的描述?model=gptimage&transparent=true
```

### 图像到图像
```
https://pollinations.ai/p/基于此图像的描述?model=kontext&image=输入图像URL
```

## 限制说明

- **免费使用**：无需API密钥
- **速率限制**：每IP每秒1个请求，每5秒间隔
- **图像缓存**：相同参数会返回缓存结果

## 错误处理

- `200`：成功
- `400`：参数错误
- `429`：请求过快
- `500`：服务器错误

---

**提示**：将上述URL中的"你的图像描述"替换为任何你想要生成的图像描述，支持中英文。