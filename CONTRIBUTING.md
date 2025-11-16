# 贡献指南

感谢您对多模态游戏资产生成器项目的关注！我们欢迎所有形式的贡献，包括但不限于：

- 🐛 报告Bug
- 💡 提出新功能建议
- 📝 改进文档
- 🔧 提交代码修复
- 🎨 优化UI/UX设计
- 🧪 编写测试用例

## 📋 开始之前

在开始贡献之前，请确保：

1. 您已经阅读了项目的 [README.md](./README.md)
2. 了解项目的技术栈和架构
3. 同意项目的 [MIT 许可证](./LICENSE)
4. 遵循本贡献指南的规范

## 🚀 快速开始

### 1. Fork 项目

点击 GitHub 页面右上角的 "Fork" 按钮，将项目 fork 到您的账户下。

### 2. 克隆项目

```bash
git clone https://github.com/YOUR-USERNAME/game-asset-generator.git
cd game-asset-generator
```

### 3. 设置上游仓库

```bash
git remote add upstream https://github.com/ORIGINAL-OWNER/game-asset-generator.git
```

### 4. 安装依赖

```bash
npm install
```

### 5. 创建开发分支

```bash
git checkout -b feature/your-feature-name
# 或者
git checkout -b fix/your-bug-fix
```

## 🛠️ 开发规范

### 代码风格

我们使用以下工具来保持代码质量：

- **ESLint**: JavaScript/TypeScript 代码检查
- **Prettier**: 代码格式化
- **TypeScript**: 类型检查

在提交代码前，请运行：

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# 类型检查
npm run type-check
```

### 提交规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**类型说明：**
- `feat`: 新功能
- `fix`: Bug修复
- `docs`: 文档更新
- `style`: 代码格式化（不影响功能）
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

**示例：**
```
feat(generator): add support for new image generation service

- Implement Volcengine API integration
- Add error handling for service failures
- Update documentation

Closes #123
```

## 📝 提交 Pull Request

### 1. 确保代码质量

在提交 PR 前，请确保：

- [ ] 代码通过所有测试
- [ ] 代码符合项目的编码规范
- [ ] 添加了必要的测试用例
- [ ] 更新了相关文档
- [ ] 提交信息符合规范

### 2. 创建 Pull Request

1. 推送到您的 fork 仓库：
```bash
git push origin feature/your-feature-name
```

2. 在 GitHub 上创建 Pull Request
3. 填写 PR 模板中的必要信息
4. 等待代码审查

### 3. PR 模板

请使用以下模板创建 PR：

```markdown
## 📋 变更描述
简要描述这个 PR 的变更内容。

## 🎯 变更类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 代码重构
- [ ] 文档更新
- [ ] 性能优化
- [ ] 其他：_________

## 🧪 测试
- [ ] 已添加测试用例
- [ ] 现有测试通过
- [ ] 手动测试通过

## 📸 截图（如适用）
如果是 UI 相关变更，请提供截图。

## 🔗 相关 Issue
Closes #(issue number)

## ✅ 检查清单
- [ ] 我的代码遵循项目的编码规范
- [ ] 我已经进行了自我审查
- [ ] 我已经添加了必要的注释
- [ ] 我的变更没有产生新的警告
- [ ] 我已经添加了测试来证明我的修复是有效的或我的功能可以工作
- [ ] 新的和现有的单元测试都通过了我的变更
- [ ] 任何依赖的变更都已经合并和发布
```

## 🐛 报告 Bug

使用以下模板报告 Bug：

```markdown
**Bug 描述**
简要描述遇到的问题。

**重现步骤**
1. 进入 '...'
2. 点击 '....'
3. 滚动到 '....'
4. 看到错误

**期望行为**
描述您期望发生的情况。

**实际行为**
描述实际发生的情况。

**截图**
如果适用，请添加截图来帮助解释您的问题。

**环境信息：**
- 操作系统: [例如 iOS]
- 浏览器: [例如 chrome, safari]
- 版本: [例如 22]

**附加信息**
添加任何其他关于问题的信息。
```

## 💡 功能建议

使用以下模板提出新功能：

```markdown
**功能描述**
简要描述您希望添加的功能。

**问题背景**
描述这个功能要解决的问题。

**解决方案**
描述您期望的解决方案。

**替代方案**
描述您考虑过的其他解决方案。

**附加信息**
添加任何其他关于功能请求的信息。
```

## 🏗️ 项目结构

了解项目结构有助于您更好地贡献：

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
└── docs/                 # 项目文档
```

## 🎯 开发优先级

当前开发优先级：

1. **高优先级**
   - 以图生图功能完善
   - 错误处理优化
   - 性能优化

2. **中优先级**
   - 用户系统实现
   - 更多AI服务集成
   - 移动端适配

3. **低优先级**
   - 主题系统
   - 插件系统
   - 国际化支持

## 📞 联系方式

如有任何疑问，请通过以下方式联系我们：

- 📧 Email: your-email@example.com
- 💬 GitHub Discussions: [讨论区](https://github.com/your-username/game-asset-generator/discussions)
- 🐛 Issues: [问题追踪](https://github.com/your-username/game-asset-generator/issues)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

再次感谢您的贡献！🎉