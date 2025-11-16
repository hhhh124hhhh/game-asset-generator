# 项目架构文档

## 系统架构概述

本项目是一个基于 Next.js 14 的多模态游戏资产生成平台，采用现代化的前端技术栈，提供 AI 驱动的图像生成、优化和翻译服务。

## 技术栈

### 前端框架
- **Next.js 14.0.4** - React 全栈框架，支持 SSR/SSG
- **React 18.2.0** - 用户界面构建
- **TypeScript 5.3.3** - 类型安全的 JavaScript

### UI 组件库
- **Radix UI** - 无样式、可访问的组件原语
  - @radix-ui/react-dialog
  - @radix-ui/react-dropdown-menu
  - @radix-ui/react-label
  - @radix-ui/react-progress
  - @radix-ui/react-scroll-area
  - @radix-ui/react-separator
  - @radix-ui/react-slider
  - @radix-ui/react-slot
  - @radix-ui/react-switch
  - @radix-ui/react-tabs
  - @radix-ui/react-toast
- **Tailwind CSS 3.4.1** - 实用优先的 CSS 框架
- **Lucide React** - 图标库
- **Class Variance Authority** - 组件变体管理
- **clsx & tailwind-merge** - 条件类名管理

### 状态管理
- **Zustand** - 轻量级状态管理
- **React Hook Form** - 表单状态管理
- **Zod** - 运行时类型验证

### 图像处理
- **HTML Canvas API** - 客户端图像处理
- **File API** - 文件上传和处理

## 项目结构

```
game-asset-generator/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # 根布局
│   │   ├── page.tsx           # 主页面
│   │   ├── globals.css        # 全局样式
│   │   └── api/               # API 路由
│   │       ├── image/         # 图像生成 API
│   │       ├── optimize/      # 提示词优化 API
│   │       └── translate/     # 翻译 API
│   ├── components/            # React 组件
│   │   ├── ui/               # 基础 UI 组件
│   │   ├── layout/           # 布局组件
│   │   ├── forms/            # 表单组件
│   │   └── features/         # 功能组件
│   ├── lib/                  # 工具库
│   │   ├── api.ts           # API 客户端
│   │   ├── utils.ts         # 通用工具函数
│   │   └── types.ts         # TypeScript 类型定义
│   ├── hooks/               # 自定义 React Hooks
│   ├── store/               # 状态管理
│   └── styles/              # 样式文件
├── docs/                    # 项目文档
├── public/                  # 静态资源
└── .github/                # GitHub 配置
```

## 核心功能模块

### 1. 图像生成模块
- **文本到图像生成**：基于 AI 模型的图像创建
- **图像到图像转换**：基于参考图像的风格迁移
- **批量处理**：支持多个图像同时生成

### 2. 提示词优化模块
- **智能优化**：AI 驱动的提示词增强
- **多语言支持**：中文提示词优化
- **模板系统**：预设的游戏资产生成模板

### 3. 翻译模块
- **多语言翻译**：支持多种语言互译
- **上下文感知**：游戏领域专用翻译
- **批量翻译**：文本批量处理

### 4. 用户界面模块
- **响应式设计**：适配多种设备
- **实时预览**：生成过程可视化
- **历史记录**：生成历史管理

## 数据流架构

```mermaid
graph TD
    A[用户界面] --> B[状态管理]
    B --> C[API 客户端]
    C --> D[Next.js API Routes]
    D --> E[外部 AI 服务]
    E --> D
    D --> C
    C --> B
    B --> A
    
    F[文件上传] --> G[图像处理]
    G --> H[Canvas 操作]
    H --> I[预览显示]
    I --> A
```

## 状态管理架构

使用 Zustand 进行状态管理，主要包含以下 Store：

### 1. Image Store
```typescript
interface ImageStore {
  images: GeneratedImage[]
  currentImage: GeneratedImage | null
  isLoading: boolean
  error: string | null
  
  // Actions
  generateImage: (prompt: string) => Promise<void>
  uploadImage: (file: File) => Promise<void>
  clearImages: () => void
}
```

### 2. Settings Store
```typescript
interface SettingsStore {
  language: string
  theme: 'light' | 'dark'
  apiSettings: ApiConfig
  
  // Actions
  updateSettings: (settings: Partial<SettingsStore>) => void
}
```

## API 架构

### RESTful API 设计
- **POST /api/image/generate** - 图像生成
- **POST /api/image/optimize** - 提示词优化
- **POST /api/translate** - 文本翻译
- **GET /api/history** - 获取历史记录

### 请求/响应格式
```typescript
// 统一响应格式
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
}
```

## 安全架构

### 1. 输入验证
- 使用 Zod 进行运行时类型验证
- 文件类型和大小限制
- XSS 防护

### 2. API 安全
- 请求频率限制
- API 密钥管理
- 错误信息脱敏

### 3. 数据保护
- 客户端数据加密
- 敏感信息不存储
- 用户隐私保护

## 性能优化策略

### 1. 前端优化
- **代码分割**：Next.js 自动代码分割
- **懒加载**：组件和图像懒加载
- **缓存策略**：HTTP 缓存和本地存储

### 2. 图像处理优化
- **Canvas 优化**：离屏渲染
- **压缩算法**：图像压缩和格式优化
- **内存管理**：及时释放图像资源

### 3. 网络优化
- **请求合并**：批量 API 调用
- **错误重试**：智能重试机制
- **预加载**：关键资源预加载

## 部署架构

### 开发环境
- **本地开发**：Next.js 开发服务器
- **热重载**：代码变更实时更新
- **调试工具**：React DevTools

### 生产环境
- **静态导出**：Next.js 静态站点生成
- **CDN 部署**：全球内容分发网络
- **监控告警**：性能和错误监控

## 扩展性设计

### 1. 插件系统
- **模块化设计**：功能模块独立
- **插件接口**：标准化插件 API
- **动态加载**：按需加载插件

### 2. 多平台支持
- **PWA 支持**：渐进式 Web 应用
- **移动端适配**：响应式设计
- **桌面端**：Electron 包装

### 3. 国际化
- **多语言界面**：i18n 支持
- **本地化资源**：地区特定资源
- **文化适配**：UI 文化适配

## 开发工作流

### 1. 开发流程
```mermaid
graph LR
    A[功能设计] --> B[组件开发]
    B --> C[单元测试]
    C --> D[集成测试]
    D --> E[代码审查]
    E --> F[部署发布]
```

### 2. 代码规范
- **ESLint**：代码质量检查
- **Prettier**：代码格式化
- **TypeScript**：类型安全
- **Husky**：Git 钩子

### 3. 测试策略
- **单元测试**：Jest + React Testing Library
- **集成测试**：API 端点测试
- **E2E 测试**：用户流程测试
- **性能测试**：Lighthouse CI

## 监控和维护

### 1. 性能监控
- **Core Web Vitals**：关键性能指标
- **错误追踪**：异常监控和报告
- **用户行为**：使用情况分析

### 2. 维护策略
- **定期更新**：依赖包安全更新
- **代码重构**：技术债务管理
- **文档维护**：技术文档同步更新

## 未来规划

### 1. 技术演进
- **AI 模型升级**：更先进的生成模型
- **实时协作**：多人协作功能
- **云端同步**：数据云端存储

### 2. 功能扩展
- **3D 资产生成**：三维模型创建
- **动画生成**：动态资产创建
- **音频生成**：音效和音乐生成

### 3. 生态建设
- **插件市场**：第三方插件生态
- **社区建设**：开发者社区
- **开源贡献**：开源社区协作