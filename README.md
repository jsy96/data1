# HS编码管理系统

这是一个部署在Vercel上的HS编码数据库增删查改网页程序，数据源为`HScode.txt`文件。程序提供完整的CRUD功能，并且API可供其他程序使用。

## 功能特性

- ✅ 完整的CRUD操作（增删查改）
- ✅ TSV文件数据导入
- ✅ 响应式前端界面
- ✅ RESTful API
- ✅ OpenAPI文档
- ✅ 健康检查端点
- ✅ 部署在Vercel
- ✅ 使用Vercel Postgres数据库

## 快速开始

### 1. 本地开发

```bash
# 克隆项目
git clone <repository-url>
cd data1

# 安装依赖
npm install

# 设置环境变量
cp .env.local.example .env.local
# 编辑.env.local文件，配置数据库连接

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### 2. 数据库设置

#### 本地开发
1. 安装PostgreSQL
2. 创建数据库：`hscode_db`
3. 在`.env.local`中配置连接字符串

#### Vercel部署
1. 在Vercel控制台创建新项目
2. 在Storage标签页创建Postgres数据库
3. 获取数据库连接字符串
4. 在Vercel项目设置中添加环境变量：
   - `DATABASE_URL`
   - `POSTGRES_URL`（如果需要）
5. 重新部署项目

### 3. 数据导入

#### 方法一：命令行导入
```bash
npm run import-data
# 或指定文件
npm run import-data -- public/HScode.txt --clear
```

#### 方法二：Web界面导入
1. 访问 http://localhost:3000
2. 点击"导入数据"按钮
3. 选择`public/HScode.txt`文件
4. 选择是否清空现有数据
5. 点击导入

### 4. 部署到Vercel

```bash
# 安装Vercel CLI
npm i -g vercel

# 登录Vercel
vercel login

# 部署项目
vercel

# 生产环境部署
vercel --prod
```

## API使用

### API端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/hscodes` | 获取HS编码列表 |
| POST | `/api/hscodes` | 创建HS编码记录 |
| GET | `/api/hscodes/{id}` | 获取单个记录 |
| PUT | `/api/hscodes/{id}` | 更新记录 |
| DELETE | `/api/hscodes/{id}` | 删除记录 |
| POST | `/api/hscodes/import` | 导入TSV数据 |
| GET | `/api/health` | 健康检查 |
| GET | `/api/docs` | API文档 |

### API文档
访问 `/api/docs` 查看完整的OpenAPI文档。

### 示例请求

```bash
# 获取所有HS编码
curl -X GET "https://your-app.vercel.app/api/hscodes"

# 创建新记录
curl -X POST "https://your-app.vercel.app/api/hscodes" \
  -H "Content-Type: application/json" \
  -d '{
    "serial_number": 24,
    "hs_code": "99999999",
    "english_name": "TEST ITEM",
    "chinese_notes": "测试物品"
  }'

# 导入数据
curl -X POST "https://your-app.vercel.app/api/hscodes/import" \
  -F "file=@HScode.txt" \
  -F "clearExisting=true"
```

## 项目结构

```
data1/
├── app/                    # Next.js App Router
│   ├── api/               # API端点
│   ├── components/        # React组件
│   ├── layout.tsx        # 根布局
│   └── page.tsx          # 主页面
├── lib/                   # 工具函数和配置
│   ├── db.ts             # 数据库连接
│   ├── types.ts          # TypeScript类型定义
│   └── utils.ts          # 工具函数
├── scripts/              # 脚本
│   └── import-data.ts    # 数据导入脚本
├── public/               # 静态文件
│   └── HScode.txt        # 数据源文件
├── .env.local.example    # 环境变量示例
├── vercel.json          # Vercel配置
└── package.json         # 项目依赖
```

## 环境变量

| 变量名 | 描述 | 示例 |
|--------|------|------|
| DATABASE_URL | 数据库连接字符串 | postgresql://user:pass@host:5432/db |
| NEXT_PUBLIC_API_URL | API基础URL | http://localhost:3000/api |
| NODE_ENV | 环境变量 | development/production |

## 开发指南

### 添加新功能
1. 在`app/api/`下创建新的API端点
2. 在`app/components/`下创建React组件
3. 在`lib/`下添加工具函数
4. 更新TypeScript类型定义

### 数据库迁移
如果需要修改数据库表结构：
1. 创建新的迁移脚本
2. 更新`lib/db.ts`中的`initTable`函数
3. 重新初始化数据库

### 测试
```bash
# 运行开发服务器
npm run dev

# 测试API端点
curl http://localhost:3000/api/health
curl http://localhost:3000/api/hscodes

# 测试数据导入
npm run import-data
```

## 故障排除

### 数据库连接失败
1. 检查环境变量是否正确
2. 确认数据库服务正在运行
3. 检查网络连接和防火墙设置

### API返回错误
1. 查看服务器日志
2. 检查请求格式和参数
3. 验证数据库权限

### 部署失败
1. 检查Vercel部署日志
2. 确认环境变量已设置
3. 验证项目配置

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **数据库**: Vercel Postgres (PostgreSQL)
- **样式**: Tailwind CSS
- **API**: RESTful + OpenAPI
- **部署**: Vercel
- **语言**: TypeScript

## 许可证

MIT

## 支持

如有问题，请提交Issue或联系开发者。
