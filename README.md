# 🎮 多模态游戏资产生成器

一个基于 Next.js 和 AI 技术的智能游戏资产生成平台，支持文生图和以图生图功能，集成多个AI图像生成服务。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14.0.4-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.x-38B2AC)

## ✨ 功能特性

### 🎨 核心功能
- **文生图生成**：基于文本描述生成高质量游戏资产图像
- **以图生图生成** 🚧：基于参考图像进行风格转换和内容生成（开发中）
- **多服务集成**：支持 Pollinations、通义万相、火山引擎等多个AI服务
- **智能提示词优化**：自动优化和增强用户输入的提示词
- **多语言支持**：支持中英文提示词输入和翻译

### 🛠️ 技术特性
- **现代化技术栈**：Next.js 14 + TypeScript + Tailwind CSS
- **响应式设计**：完美适配桌面和移动设备
- **实时预览**：即时查看生成结果
- **批量处理**：支持批量生成和管理
- **历史记录**：完整的生成历史和收藏管理
- **API 集成**：RESTful API 支持第三方集成

### 🎯 游戏资产类型
- 角色设计（Character Design）
- 道具物品（Items & Props）
- 场景环境（Environments）
- UI 界面元素（UI Elements）
- 特效素材（Effects）
- 建筑结构（Architecture）

## 🚀 快速开始

### 环境要求
- Node.js 18.x 或更高版本
- npm 或 yarn 包管理器

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/hhhh124hhhh/game-asset-generator.git
cd game-asset-generator
```

2. **安装依赖**
```bash
npm install
```

3. **环境配置**
```bash
cp .env.local.example .env.local
# 编辑 .env.local 文件，填入必要的API密钥
```

4. **启动开发服务器**
```bash
npm run dev
```

5. **访问应用**
打开浏览器访问 [http://localhost:3000](http://localhost:3000)

### 环境变量配置

在 `.env.local` 文件中配置以下环境变量：

```env
# Pollinations API
POLLINATIONS_API_KEY=your_pollinations_api_key

# 通义万相 API
ALIYUN_ACCESS_KEY_ID=your_aliyun_access_key_id
ALIYUN_ACCESS_KEY_SECRET=your_aliyun_access_key_secret

# 火山引擎 API
VOLCENGINE_ACCESS_KEY=your_volcengine_access_key
VOLCENGINE_SECRET_KEY=your_volcengine_secret_key

# 百度翻译 API（可选）
BAIDU_TRANSLATE_APP_ID=your_baidu_app_id
BAIDU_TRANSLATE_SECRET=your_baidu_secret
```

## 📖 使用指南

### 基础使用

1. **选择资产类型**：从角色、道具、场景等类型中选择
2. **输入描述**：在文本框中输入详细的图像描述
3. **调整参数**：设置图像尺寸、风格等参数
4. **生成图像**：点击生成按钮开始AI创作
5. **下载保存**：满意的结果可以下载到本地

### 高级功能

- **提示词优化**：使用智能优化功能提升生成质量
- **批量生成**：一次生成多个变体图像
- **历史管理**：查看和管理历史生成记录
- **收藏功能**：收藏优秀作品便于后续使用

## 🏗️ 项目结构

```
game-asset-generator/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── img2img-demo/      # 以图生图演示页面
│   └── ...
├── components/            # React 组件
│   ├── generator/         # 生成器相关组件
│   ├── ui/               # 基础UI组件
│   └── ...
├── lib/                   # 工具库和API集成
│   ├── api.ts            # 主要API函数
│   ├── aliyun-wanxiang.ts # 通义万相集成
│   ├── volcengine.ts     # 火山引擎集成
│   └── ...
├── hooks/                # 自定义React Hooks
├── types/                # TypeScript 类型定义
└── public/               # 静态资源
```

## 🔧 开发指南

### 本地开发

```bash
# 启动开发服务器
npm run dev

# 类型检查
npm run type-check

# 代码格式化
npm run format

# 代码检查
npm run lint
```

### 构建部署

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

## 🤝 贡献指南

我们欢迎所有形式的贡献！请查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解详细信息。

### 贡献方式
- 🐛 报告Bug
- 💡 提出新功能建议
- 📝 改进文档
- 🔧 提交代码修复
- 🎨 优化UI/UX设计

## 📋 开发状态

| 功能模块 | 状态 | 说明 |
|---------|------|------|
| 文生图生成 | ✅ 已完成 | 支持多个AI服务 |
| 以图生图生成 | 🚧 开发中 | 基础功能已实现，正在优化 |
| 提示词优化 | ✅ 已完成 | 智能优化和多语言支持 |
| 历史记录 | ✅ 已完成 | 完整的历史管理功能 |
| 收藏功能 | ✅ 已完成 | 支持收藏和分类管理 |
| API接口 | ✅ 已完成 | RESTful API支持 |
| 用户系统 | 📋 计划中 | 用户注册和登录功能 |

## 📄 许可证

本项目采用 [MIT 许可证](./LICENSE)。

## 🙏 致谢

感谢以下开源项目和服务：

- [Next.js](https://nextjs.org/) - React 框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [Pollinations](https://pollinations.ai/) - AI 图像生成服务
- [通义万相](https://wanxiang.aliyun.com/) - 阿里云AI图像生成
- [火山引擎](https://www.volcengine.com/) - 字节跳动AI服务

## 📞 联系我们

- 📧 Email: [hhhh124hhhh@qq.com](mailto:hhhh124hhhh@qq.com)
- 🐛 Issues: [GitHub Issues](https://github.com/hhhh124hhhh/game-asset-generator/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/hhhh124hhhh/game-asset-generator/discussions)

---

⭐ 如果这个项目对你有帮助，请给我们一个Star！