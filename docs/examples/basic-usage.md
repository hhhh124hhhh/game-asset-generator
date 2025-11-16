# 基础用法示例

本文档提供了游戏资源生成器的基础使用示例，帮助您快速上手各项功能。

## 🎨 图像生成示例

### 1. 基础文本生成图像

```typescript
import { useState } from 'react';
import { generateImage } from '@/lib/api-service-manager';

export default function BasicImageGeneration() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    try {
      const result = await generateImage({
        prompt,
        service: 'pollinations',
        width: 512,
        height: 512,
        style: 'realistic'
      });
      
      setImageUrl(result.imageUrl);
    } catch (error) {
      console.error('生成失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">基础图像生成</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            描述您想要的图像
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：游戏角色，勇者，像素风格"
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
        </div>
        
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? '生成中...' : '生成图像'}
        </button>
        
        {imageUrl && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">生成结果：</h3>
            <img 
              src={imageUrl} 
              alt="生成的图像" 
              className="w-full rounded-lg shadow-lg"
            />
          </div>
        )}
      </div>
    </div>
  );
}
```

### 2. 不同风格生成

```typescript
const stylePresets = {
  'pixel-art': {
    name: '像素艺术',
    promptSuffix: '，8-bit像素风格，复古游戏',
    width: 256,
    height: 256
  },
  'anime': {
    name: '动漫风格',
    promptSuffix: '，日式动漫风格，色彩鲜艳',
    width: 512,
    height: 512
  },
  'realistic': {
    name: '写实风格',
    promptSuffix: '，写实风格，细节丰富，高清',
    width: 512,
    height: 512
  },
  'cartoon': {
    name: '卡通风格',
    promptSuffix: '，卡通风格，可爱，色彩明亮',
    width: 512,
    height: 512
  }
};

export function StyleSelector() {
  const [selectedStyle, setSelectedStyle] = useState('pixel-art');
  const [basePrompt, setBasePrompt] = useState('游戏角色');

  const generateWithStyle = async () => {
    const style = stylePresets[selectedStyle as keyof typeof stylePresets];
    const fullPrompt = basePrompt + style.promptSuffix;
    
    return await generateImage({
      prompt: fullPrompt,
      service: 'pollinations',
      width: style.width,
      height: style.height
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">基础描述</label>
        <input
          type="text"
          value={basePrompt}
          onChange={(e) => setBasePrompt(e.target.value)}
          className="w-full p-2 border rounded"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">选择风格</label>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(stylePresets).map(([key, style]) => (
            <button
              key={key}
              onClick={() => setSelectedStyle(key)}
              className={`p-3 rounded-lg border-2 transition-colors ${
                selectedStyle === key 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {style.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

## 🔄 以图生图示例

```typescript
import { useState, useRef } from 'react';
import { generateImageFromImage } from '@/lib/api-service-manager';

export default function ImageToImageExample() {
  const [sourceImage, setSourceImage] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [resultImage, setResultImage] = useState<string>('');
  const [strength, setStrength] = useState(0.7);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSourceImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage || !prompt.trim()) return;

    try {
      const result = await generateImageFromImage({
        sourceImage,
        prompt,
        strength,
        service: 'pollinations'
      });
      
      setResultImage(result.imageUrl);
    } catch (error) {
      console.error('以图生图失败:', error);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">以图生图</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 左侧：输入区域 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              上传参考图像
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400"
            >
              {sourceImage ? '更换图像' : '选择图像'}
            </button>
            
            {sourceImage && (
              <img 
                src={sourceImage} 
                alt="参考图像" 
                className="mt-2 w-full rounded-lg"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              变换描述
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="描述您想要的变换效果"
              className="w-full p-3 border rounded-lg"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              变换强度: {strength.toFixed(1)}
            </label>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={strength}
              onChange={(e) => setStrength(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!sourceImage || !prompt.trim()}
            className="w-full px-4 py-2 bg-green-500 text-white rounded-lg disabled:opacity-50"
          >
            开始变换
          </button>
        </div>

        {/* 右侧：结果区域 */}
        <div>
          {resultImage && (
            <div>
              <h3 className="text-lg font-semibold mb-2">变换结果：</h3>
              <img 
                src={resultImage} 
                alt="变换后的图像" 
                className="w-full rounded-lg shadow-lg"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

## 💡 提示词优化示例

```typescript
import { useState } from 'react';
import { optimizePrompt } from '@/lib/intelligent-prompt-optimizer';

export default function PromptOptimizerExample() {
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [targetType, setTargetType] = useState('character');
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    if (!originalPrompt.trim()) return;
    
    setLoading(true);
    try {
      const result = await optimizePrompt({
        prompt: originalPrompt,
        targetType: targetType as 'character' | 'environment' | 'item',
        style: 'game-asset'
      });
      
      setOptimizedPrompt(result.optimizedPrompt);
    } catch (error) {
      console.error('优化失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">智能提示词优化</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            原始提示词
          </label>
          <textarea
            value={originalPrompt}
            onChange={(e) => setOriginalPrompt(e.target.value)}
            placeholder="输入简单的描述，如：游戏角色"
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            目标类型
          </label>
          <select
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
            className="w-full p-2 border rounded-lg"
          >
            <option value="character">角色</option>
            <option value="environment">环境</option>
            <option value="item">物品</option>
          </select>
        </div>

        <button
          onClick={handleOptimize}
          disabled={loading || !originalPrompt.trim()}
          className="px-6 py-2 bg-purple-500 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? '优化中...' : '优化提示词'}
        </button>

        {optimizedPrompt && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">优化后的提示词：</h3>
            <p className="text-sm text-gray-700">{optimizedPrompt}</p>
            
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(optimizedPrompt);
                  // 可以添加toast提示
                }}
                className="px-3 py-1 bg-blue-500 text-white text-sm rounded"
              >
                复制
              </button>
              <button
                onClick={() => {
                  // 直接使用优化后的提示词生成图像
                  generateImage({ prompt: optimizedPrompt });
                }}
                className="px-3 py-1 bg-green-500 text-white text-sm rounded"
              >
                生成图像
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

## 🌐 多语言支持示例

```typescript
import { useState } from 'react';
import { translateText } from '@/lib/translate';

export default function MultiLanguageExample() {
  const [text, setText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [loading, setLoading] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' }
  ];

  const handleTranslate = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    try {
      const result = await translateText({
        text,
        targetLanguage
      });
      
      setTranslatedText(result.translatedText);
    } catch (error) {
      console.error('翻译失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">多语言支持</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            输入中文提示词
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="例如：像素风格的勇者角色"
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            目标语言
          </label>
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="w-full p-2 border rounded-lg"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleTranslate}
          disabled={loading || !text.trim()}
          className="px-6 py-2 bg-indigo-500 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? '翻译中...' : '翻译'}
        </button>

        {translatedText && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">翻译结果：</h3>
            <p className="text-sm text-gray-700">{translatedText}</p>
            
            <button
              onClick={() => {
                navigator.clipboard.writeText(translatedText);
              }}
              className="mt-2 px-3 py-1 bg-blue-500 text-white text-sm rounded"
            >
              复制翻译结果
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
```

## 📦 完整集成示例

```typescript
import { useState } from 'react';

export default function CompleteWorkflowExample() {
  const [step, setStep] = useState(1);
  const [prompt, setPrompt] = useState('');
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [translatedPrompt, setTranslatedPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('en');

  const workflow = {
    1: {
      title: '输入基础描述',
      component: (
        <div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="描述您想要的游戏资源"
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
          <button
            onClick={() => setStep(2)}
            disabled={!prompt.trim()}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
          >
            下一步：优化提示词
          </button>
        </div>
      )
    },
    2: {
      title: '优化提示词',
      component: (
        <div>
          <button
            onClick={async () => {
              const result = await optimizePrompt({ prompt });
              setOptimizedPrompt(result.optimizedPrompt);
            }}
            className="px-4 py-2 bg-purple-500 text-white rounded"
          >
            优化提示词
          </button>
          {optimizedPrompt && (
            <div className="mt-3 p-3 bg-gray-50 rounded">
              <p>{optimizedPrompt}</p>
              <button
                onClick={() => setStep(3)}
                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
              >
                下一步：翻译
              </button>
            </div>
          )}
        </div>
      )
    },
    3: {
      title: '翻译提示词',
      component: (
        <div>
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="w-full p-2 border rounded mb-2"
          >
            <option value="en">English</option>
            <option value="ja">日本語</option>
            <option value="ko">한국어</option>
          </select>
          <button
            onClick={async () => {
              const result = await translateText({
                text: optimizedPrompt,
                targetLanguage
              });
              setTranslatedPrompt(result.translatedText);
            }}
            className="px-4 py-2 bg-indigo-500 text-white rounded"
          >
            翻译
          </button>
          {translatedPrompt && (
            <div className="mt-3 p-3 bg-blue-50 rounded">
              <p>{translatedPrompt}</p>
              <button
                onClick={() => setStep(4)}
                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
              >
                下一步：生成图像
              </button>
            </div>
          )}
        </div>
      )
    },
    4: {
      title: '生成图像',
      component: (
        <div>
          <button
            onClick={async () => {
              const result = await generateImage({
                prompt: translatedPrompt,
                service: 'pollinations'
              });
              setGeneratedImage(result.imageUrl);
            }}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            生成图像
          </button>
          {generatedImage && (
            <div className="mt-3">
              <img src={generatedImage} alt="生成的图像" className="w-full rounded" />
              <button
                onClick={() => {
                  // 重置工作流
                  setStep(1);
                  setPrompt('');
                  setOptimizedPrompt('');
                  setTranslatedPrompt('');
                  setGeneratedImage('');
                }}
                className="mt-2 px-4 py-2 bg-gray-500 text-white rounded"
              >
                开始新的创作
              </button>
            </div>
          )}
        </div>
      )
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">完整工作流</h2>
          <span className="text-sm text-gray-500">步骤 {step}/4</span>
        </div>
        
        <div className="flex space-x-2">
          {[1, 2, 3, 4].map(num => (
            <div
              key={num}
              className={`flex-1 h-2 rounded ${
                num <= step ? 'bg-blue-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">
          {workflow[step as keyof typeof workflow].title}
        </h3>
        {workflow[step as keyof typeof workflow].component}
      </div>
    </div>
  );
}
```

## 🎯 最佳实践

### 1. 提示词编写技巧
- 使用具体、描述性的语言
- 包含风格、色彩、构图等信息
- 避免模糊或矛盾的描述

### 2. 图像生成优化
- 选择合适的图像尺寸
- 根据用途调整生成参数
- 多次尝试获得最佳效果

### 3. 性能优化
- 使用防抖处理用户输入
- 实现图像缓存机制
- 合理设置请求超时

### 4. 用户体验
- 提供加载状态反馈
- 实现错误处理和重试
- 支持操作撤销功能

这些示例涵盖了项目的主要功能使用方法，您可以根据实际需求进行调整和扩展。