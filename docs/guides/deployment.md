# 部署指南

本文档详细说明了如何在不同环境中部署多模态游戏资产生成平台。

## 部署环境要求

### 系统要求
- **操作系统**：Windows 10+, macOS 10.15+, Ubuntu 18.04+
- **Node.js**：18.17.0 或更高版本
- **内存**：最少 4GB RAM，推荐 8GB+
- **存储**：最少 10GB 可用空间

### 网络要求
- **带宽**：稳定的互联网连接
- **端口**：3000（开发环境）、80/443（生产环境）
- **防火墙**：允许 HTTP/HTTPS 流量

## 本地开发部署

### 1. 环境准备

```bash
# 检查 Node.js 版本
node --version  # 应该 >= 18.17.0

# 检查 npm 版本
npm --version   # 应该 >= 9.0.0
```

### 2. 项目安装

```bash
# 克隆项目
git clone https://github.com/your-username/game-asset-generator.git
cd game-asset-generator

# 安装依赖
npm install

# 复制环境变量文件
cp .env.example .env.local
```

### 3. 环境配置

编辑 `.env.local` 文件：

```env
# API 配置
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
OPENAI_API_KEY=your_openai_api_key_here
STABILITY_API_KEY=your_stability_api_key_here

# 开发配置
NODE_ENV=development
PORT=3000
```

### 4. 启动开发服务器

```bash
# 启动开发服务器
npm run dev

# 或者使用生产模式启动
npm run build
npm start
```

访问 http://localhost:3000 查看应用。

## 生产环境部署

### 1. 静态站点部署（推荐）

#### Vercel 部署

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel --prod
```

#### Netlify 部署

1. **构建配置**：
   ```bash
   npm run build
   ```

2. **Netlify 设置**：
   - Build command: `npm run build`
   - Publish directory: `out`
   - Node version: `18`

3. **环境变量**：
   在 Netlify 控制台中设置必要的环境变量。

#### 自定义服务器部署

```bash
# 构建静态文件
npm run build

# 使用 nginx 托管
sudo cp -r out/* /var/www/html/
```

### 2. 服务器部署（Node.js）

#### 准备工作

```bash
# 更新系统包
sudo apt update && sudo apt upgrade -y

# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2
sudo npm install -g pm2
```

#### 部署步骤

```bash
# 克隆项目
git clone https://github.com/your-username/game-asset-generator.git
cd game-asset-generator

# 安装依赖
npm ci --production

# 构建项目
npm run build

# 配置环境变量
cp .env.example .env.production
# 编辑 .env.production 文件

# 使用 PM2 启动
pm2 start ecosystem.config.js --env production
```

#### PM2 配置文件

创建 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'game-asset-generator',
    script: 'npm',
    args: 'start',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 'max',
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

## Docker 部署

### 1. Dockerfile

```dockerfile
# 多阶段构建
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package 文件
COPY package*.json ./
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 生产镜像
FROM node:18-alpine AS runner

WORKDIR /app

# 创建非 root 用户
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# 复制构建产物
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 设置权限
USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### 2. Docker Compose

创建 `docker-compose.yml`：

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
    restart: unless-stopped
    volumes:
      - ./logs:/app/logs
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
```

### 3. 部署命令

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## Nginx 配置

### 1. 基础配置

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL 配置
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # 静态文件缓存
    location /_next/static {
        alias /app/.next/static;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # 主应用
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 监控和日志

### 1. PM2 监控

```bash
# 查看进程状态
pm2 status

# 查看实时日志
pm2 logs

# 监控面板
pm2 monit

# 重启应用
pm2 restart game-asset-generator
```

### 2. 日志管理

```bash
# 创建日志目录
mkdir -p logs

# 日志轮转配置（/etc/logrotate.d/game-asset-generator）
/home/user/game-asset-generator/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 user user
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 3. 健康检查

创建 `health-check.js`：

```javascript
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/health',
  method: 'GET',
  timeout: 2000
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    console.log('Health check passed');
    process.exit(0);
  } else {
    console.log(`Health check failed: ${res.statusCode}`);
    process.exit(1);
  }
});

req.on('error', (err) => {
  console.log(`Health check error: ${err.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.log('Health check timeout');
  req.destroy();
  process.exit(1);
});

req.end();
```

## 性能优化

### 1. 构建优化

```json
{
  "scripts": {
    "build": "next build",
    "build:analyze": "ANALYZE=true next build",
    "build:export": "next build && next export"
  }
}
```

### 2. 缓存策略

```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      }
    ];
  }
};
```

## 安全配置

### 1. 环境变量安全

```bash
# 设置文件权限
chmod 600 .env.production

# 使用密钥管理服务
# AWS Secrets Manager, Azure Key Vault, 等
```

### 2. 防火墙配置

```bash
# Ubuntu UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 3. SSL/TLS 配置

```bash
# 使用 Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 故障排除

### 常见问题

1. **内存不足**
   ```bash
   # 增加 swap 空间
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

2. **端口占用**
   ```bash
   # 查找占用端口的进程
   sudo lsof -i :3000
   # 终止进程
   sudo kill -9 <PID>
   ```

3. **权限问题**
   ```bash
   # 修复文件权限
   sudo chown -R $USER:$USER .
   chmod -R 755 .
   ```

### 日志分析

```bash
# 查看错误日志
tail -f logs/err.log

# 查看访问日志
tail -f /var/log/nginx/access.log

# 分析 PM2 日志
pm2 logs --lines 100
```

## 备份策略

### 1. 数据备份

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/game-asset-generator"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份应用文件
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /home/user/game-asset-generator

# 备份数据库（如果有）
# mysqldump -u username -p database_name > $BACKUP_DIR/db_$DATE.sql

# 清理旧备份（保留 7 天）
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

### 2. 自动备份

```bash
# 添加到 crontab
crontab -e

# 每天凌晨 2 点备份
0 2 * * * /home/user/backup.sh
```

## 更新部署

### 1. 零停机更新

```bash
#!/bin/bash
# deploy.sh

# 拉取最新代码
git pull origin main

# 安装新依赖
npm ci --production

# 构建新版本
npm run build

# 重启应用（零停机）
pm2 reload game-asset-generator

echo "Deployment completed successfully"
```

### 2. 回滚策略

```bash
#!/bin/bash
# rollback.sh

# 回滚到上一个版本
git checkout HEAD~1

# 重新构建和部署
npm ci --production
npm run build
pm2 reload game-asset-generator

echo "Rollback completed"
```

这个部署指南涵盖了从开发环境到生产环境的完整部署流程，包括监控、安全和故障排除等重要方面。