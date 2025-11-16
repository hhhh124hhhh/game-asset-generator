# 贡献指南

感谢您对多模态游戏资产生成平台的关注！我们欢迎所有形式的贡献，包括但不限于：

- 🐛 Bug 报告
- 💡 功能建议
- 📝 文档改进
- 🔧 代码贡献
- 🎨 UI/UX 改进
- 🧪 测试用例

## 开始之前

在开始贡献之前，请：

1. 阅读我们的 [行为准则](#行为准则)
2. 查看现有的 [Issues](https://github.com/your-username/game-asset-generator/issues)
3. 了解我们的 [项目架构](../architecture/system-design.md)

## 开发环境设置

### 1. Fork 和克隆

```bash
# Fork 项目到您的 GitHub 账户
# 然后克隆您的 fork

git clone https://github.com/YOUR-USERNAME/game-asset-generator.git
cd game-asset-generator

# 添加上游仓库
git remote add upstream https://github.com/your-username/game-asset-generator.git
```

### 2. 安装依赖

```bash
# 安装项目依赖
npm install

# 复制环境变量文件
cp .env.example .env.local

# 启动开发服务器
npm run dev
```

### 3. 开发工具配置

我们推荐使用以下开发工具：

- **IDE**：VS Code（推荐安装我们的配置文件）
- **浏览器**：Chrome（用于调试）
- **Git 客户端**：GitKraken 或 SourceTree

## 贡献流程

### 1. 创建 Issue

在开始编码之前，请先创建或查找相关的 Issue：

- **Bug 报告**：使用 [Bug 报告模板](../../.github/ISSUE_TEMPLATE/bug_report.md)
- **功能请求**：使用 [功能请求模板](../../.github/ISSUE_TEMPLATE/feature_request.md)

### 2. 创建分支

```bash
# 确保主分支是最新的
git checkout main
git pull upstream main

# 创建新分支
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

### 3. 开发和测试

#### 代码规范

我们使用以下工具确保代码质量：

- **ESLint**：代码质量检查
- **Prettier**：代码格式化
- **TypeScript**：类型安全

```bash
# 运行代码检查
npm run lint

# 自动修复代码格式
npm run lint:fix

# 类型检查
npm run type-check

# 格式化代码
npm run format
```

#### 提交规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**类型说明**：
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更新
- `style`: 代码格式化（不影响功能）
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

**示例**：
```
feat(image): add batch image generation feature

- Implement batch processing for multiple images
- Add progress indicator for batch operations
- Update UI to support batch selection

Closes #123
```

### 4. 测试

在提交之前，请确保：

```bash
# 运行所有测试
npm test

# 检查构建是否成功
npm run build

# 启动开发服务器手动测试
npm run dev
```

### 5. 提交 Pull Request

#### 准备工作

1. **同步上游**：
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **推送分支**：
   ```bash
   git push origin feature/your-feature-name
   ```

#### Pull Request 要求

使用我们的 [Pull Request 模板](../../.github/PULL_REQUEST_TEMPLATE.md)，确保包含：

- 📝 **清晰的描述**：说明您做了什么以及为什么
- 🖼️ **截图**：如果是 UI 更改，请提供前后对比
- 🧪 **测试说明**：描述如何测试您的更改
- 🔗 **相关 Issue**：链接到相关的 Issue
- ✅ **检查清单**：确认您已完成所有必要步骤

#### 代码审查

所有 Pull Request 都需要通过代码审查：

1. **自动检查**：CI/CD 会自动运行测试和代码检查
2. **人工审查**：维护者会审查您的代码
3. **反馈处理**：请及时回应审查意见

## 项目结构

### 目录说明

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 主页面
├── components/            # React 组件
│   ├── ui/               # 基础 UI 组件
│   ├── forms/            # 表单组件
│   ├── layout/           # 布局组件
│   └── features/         # 功能组件
├── lib/                  # 工具库
│   ├── api.ts           # API 客户端
│   ├── utils.ts         # 通用工具函数
│   └── types.ts         # TypeScript 类型定义
├── hooks/               # 自定义 React Hooks
├── store/               # 状态管理
└── styles/              # 样式文件
```

### 组件开发规范

#### 1. 组件结构

```typescript
// components/example/ExampleComponent.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ExampleComponentProps {
  className?: string;
  onAction?: () => void;
}

export function ExampleComponent({ 
  className, 
  onAction 
}: ExampleComponentProps) {
  const [state, setState] = useState<string>('');

  return (
    <div className={cn('example-component', className)}>
      {/* 组件内容 */}
    </div>
  );
}
```

#### 2. 样式规范

使用 Tailwind CSS 和 class-variance-authority：

```typescript
// components/ui/button.tsx
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);
```

## API 开发

### API 路由规范

```typescript
// src/app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// 请求验证
const RequestSchema = z.object({
  message: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    // 解析和验证请求
    const body = await request.json();
    const { message } = RequestSchema.parse(body);

    // 处理逻辑
    const result = await processMessage(message);

    // 返回响应
    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
      },
      { status: 400 }
    );
  }
}
```

## 测试指南

### 单元测试

```typescript
// __tests__/components/ExampleComponent.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ExampleComponent } from '@/components/example/ExampleComponent';

describe('ExampleComponent', () => {
  it('renders correctly', () => {
    render(<ExampleComponent />);
    expect(screen.getByText('Example')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<ExampleComponent onAction={handleClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### API 测试

```typescript
// __tests__/api/example.test.ts
import { POST } from '@/app/api/example/route';
import { NextRequest } from 'next/server';

describe('/api/example', () => {
  it('returns success response', async () => {
    const request = new NextRequest('http://localhost:3000/api/example', {
      method: 'POST',
      body: JSON.stringify({ message: 'test' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });
});
```

## 文档贡献

### 文档类型

- **API 文档**：`docs/api/`
- **用户指南**：`docs/guides/`
- **示例代码**：`docs/examples/`
- **架构文档**：`docs/architecture/`

### 文档规范

1. **Markdown 格式**：使用标准 Markdown
2. **代码示例**：提供可运行的代码
3. **图片和图表**：使用相对路径
4. **链接检查**：确保所有链接有效

## 性能优化

### 前端优化

1. **代码分割**：使用动态导入
2. **图片优化**：使用 Next.js Image 组件
3. **缓存策略**：合理使用缓存

```typescript
// 动态导入示例
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <div>Loading...</div>,
  ssr: false,
});
```

### 后端优化

1. **数据库查询优化**：避免 N+1 查询
2. **缓存策略**：使用 Redis 或内存缓存
3. **API 响应优化**：压缩和分页

## 安全考虑

### 前端安全

1. **XSS 防护**：使用 DOMPurify
2. **CSRF 防护**：使用 CSRF token
3. **输入验证**：客户端和服务端双重验证

### 后端安全

1. **SQL 注入防护**：使用参数化查询
2. **认证授权**：实现适当的权限控制
3. **数据加密**：敏感数据加密存储

## 发布流程

### 版本管理

我们使用 [Semantic Versioning](https://semver.org/)：

- **主版本号**：不兼容的 API 修改
- **次版本号**：向下兼容的功能性新增
- **修订号**：向下兼容的问题修正

### 发布步骤

1. **更新版本号**：
   ```bash
   npm version patch  # 或 minor/major
   ```

2. **生成更新日志**：
   ```bash
   npm run changelog
   ```

3. **创建发布标签**：
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

## 社区

### 沟通渠道

- **GitHub Issues**：Bug 报告和功能请求
- **GitHub Discussions**：一般讨论和问答
- **Discord**：实时聊天（即将推出）

### 获得帮助

如果您需要帮助：

1. 查看现有的 [Issues](https://github.com/your-username/game-asset-generator/issues)
2. 搜索 [文档](../README.md)
3. 在 [Discussions](https://github.com/your-username/game-asset-generator/discussions) 中提问

## 行为准则

### 我们的承诺

为了营造一个开放和友好的环境，我们作为贡献者和维护者承诺让每个人都能参与我们的项目和社区。

### 我们的标准

积极行为包括：

- 使用友好和包容的语言
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注对社区最有利的事情
- 对其他社区成员表示同理心

不可接受的行为包括：

- 使用性化的语言或图像
- 人身攻击或政治攻击
- 公开或私下的骚扰
- 未经明确许可发布他人的私人信息
- 其他在专业环境中可能被认为不当的行为

### 执行

项目维护者有权利和责任删除、编辑或拒绝不符合本行为准则的评论、提交、代码、Wiki 编辑、问题和其他贡献。

## 致谢

感谢所有为这个项目做出贡献的开发者！您的贡献让这个项目变得更好。

---

如果您有任何问题或建议，请随时联系我们。我们期待您的贡献！🎉