# 快速开始指南

本指南将帮助您快速搭建和运行游戏资源生成器项目。

## 🚀 快速开始

### 前置要求

确保您的开发环境满足以下要求：

- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0 或 **yarn**: >= 1.22.0
- **Git**: 最新版本

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/yourusername/game-asset-generator.git
cd game-asset-generator
```

2. **安装依赖**
```bash
npm install
# 或使用 yarn
yarn install
```

3. **环境配置**
```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件，配置必要的环境变量：
```env
# API Keys (可选，用于高级功能)
NEXT_PUBLIC_POLLINATIONS_API_KEY=your_api_key_here
NEXT_PUBLIC_GOOGLE_TRANSLATE_API_KEY=your_translate_key_here

# 应用配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **启动开发服务器**
```bash
npm run dev
# 或使用 yarn
yarn dev
```

5. **访问应用**
打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📁 项目结构

```
game-asset-generator/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── img2img-demo/      # 以图生图演示页面
│   └── ...
├── components/            # React 组件
│   ├── generator/         # 图像生成相关组件
│   ├── ui/               # 基础 UI 组件
│   └── ...
├── lib/                   # 工具库和 API 客户端
├── hooks/                 # 自定义 React Hooks
├── types/                 # TypeScript 类型定义
├── docs/                  # 项目文档
└── public/               # 静态资源
```

## 🛠️ 开发工作流

### 代码规范

项目使用以下工具确保代码质量：

- **ESLint**: JavaScript/TypeScript 代码检查
- **Prettier**: 代码格式化
- **TypeScript**: 类型检查

### 常用命令

```bash
# 开发
npm run dev              # 启动开发服务器
npm run build            # 构建生产版本
npm run start            # 启动生产服务器

# 代码质量
npm run lint             # 运行 ESLint
npm run lint:fix         # 自动修复 ESLint 问题
npm run type-check       # TypeScript 类型检查
npm run format           # 格式化代码
npm run format:check     # 检查代码格式

# 测试
npm run test             # 运行测试（当前为占位符）
```

### Git 工作流

1. **创建功能分支**
```bash
git checkout -b feature/your-feature-name
```

2. **提交代码**
```bash
git add .
git commit -m "feat: 添加新功能"
```

3. **推送分支**
```bash
git push origin feature/your-feature-name
```

4. **创建 Pull Request**
- 在 GitHub 上创建 PR
- 等待代码审查
- 合并到主分支

## 🔧 配置说明

### 环境变量

| 变量名 | 描述 | 必需 | 默认值 |
|--------|------|------|--------|
| `NEXT_PUBLIC_APP_URL` | 应用基础URL | 否 | `http://localhost:3000` |
| `NEXT_PUBLIC_POLLINATIONS_API_KEY` | Pollinations API密钥 | 否 | - |
| `NEXT_PUBLIC_GOOGLE_TRANSLATE_API_KEY` | Google翻译API密钥 | 否 | - |

### 支持的图像生成服务

当前支持的服务：

1. **Pollinations** (默认)
   - 无需API密钥
   - 支持多种风格
   - 响应速度快

2. **DALL-E** (开发中)
   - 需要OpenAI API密钥
   - 高质量图像生成

3. **Stable Diffusion** (计划中)
   - 支持本地部署
   - 高度可定制

## 🎯 核心功能

### 1. 文本生成图像
- 输入文字描述生成游戏资源
- 支持多种艺术风格
- 智能提示词优化

### 2. 以图生图
- 基于参考图像生成新图像
- 保持风格一致性
- 支持参数调节

### 3. 提示词优化
- AI驱动的提示词增强
- 多语言支持
- 风格适配

## 🔍 故障排除

### 常见问题

1. **端口被占用**
```bash
# 查找占用端口的进程
netstat -ano | findstr :3000
# 终止进程
taskkill /PID <进程ID> /F
```

2. **依赖安装失败**
```bash
# 清除缓存重新安装
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

3. **构建失败**
```bash
# 检查TypeScript错误
npm run type-check
# 检查ESLint错误
npm run lint
```

### 性能优化建议

1. **开发环境**
- 使用SSD硬盘
- 确保足够的内存(推荐8GB+)
- 关闭不必要的浏览器标签

2. **生产环境**
- 启用代码压缩
- 配置CDN
- 使用图像优化

## 📚 学习资源

### 官方文档
- [Next.js 文档](https://nextjs.org/docs)
- [React 文档](https://react.dev)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

### 项目相关
- [API 文档](./api/rest-api.md)
- [架构设计](./architecture/system-overview.md)
- [组件说明](../README.md#组件结构)

## 🤝 获取帮助

如果遇到问题，可以通过以下方式获取帮助：

1. **查看文档**: [技术文档](../README.md)
2. **搜索Issue**: [GitHub Issues](https://github.com/yourusername/game-asset-generator/issues)
3. **提交问题**: [新建Issue](https://github.com/yourusername/game-asset-generator/issues/new)
4. **联系维护者**: your.email@example.com

## 🎉 下一步

恭喜！您已经成功搭建了开发环境。接下来可以：

1. 阅读 [架构文档](./architecture/system-overview.md) 了解系统设计
2. 查看 [API文档](./api/rest-api.md) 学习接口使用
3. 尝试 [示例代码](../examples/basic-usage.md) 进行实践
4. 参与 [项目贡献](../../CONTRIBUTING.md)

---

**祝您开发愉快！** 🚀