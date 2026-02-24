# TodoList Pro - 全网待办清单应用

一款功能完整、支持多用户在线使用的云端待办清单Web应用。

## 功能特性

### 用户系统
- 用户注册与登录（邮箱/密码方式）
- 用户个人资料管理
- 记住登录状态（JWT token）
- 密码修改功能

### 待办事项管理
- 创建新的待办事项（包含标题、描述、截止日期、优先级）
- 编辑已有待办事项
- 删除待办事项（支持批量删除）
- 标记待办事项为"已完成"状态
- 按状态（全部/进行中/已完成）筛选查看
- 按截止日期、优先级排序

### 高级功能
- 为待办事项添加标签/分类
- 设置每日/每周重复任务
- 任务提醒功能（浏览器通知）
- 数据统计面板（显示已完成任务数、进行中任务数等）

### 数据同步
- 所有数据实时同步到云端数据库
- 支持多设备间数据同步
- 用户数据完全隔离

## 技术栈

### 前端
- React 18 + TypeScript
- Vite 5
- React Router v6
- Zustand (状态管理)
- Ant Design 5 (UI组件库)
- Tailwind CSS 3
- Supabase.js

### 后端
- Supabase Auth (用户认证)
- Supabase Database (PostgreSQL)
- Row Level Security (数据隔离)

## 快速开始

### 前置要求
- Node.js >= 18
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env.local` 并填写您的Supabase配置：

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase 配置

1. 创建一个新的 Supabase 项目
2. 在 SQL Editor 中运行 `supabase/migrations/001_initial.sql` 中的SQL
3. 复制项目URL和anon key到 `.env.local`

### 开发

```bash
npm run dev
```

访问 http://localhost:3000

### 构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 项目结构

```
todolist-pro/
├── public/                    # 静态资源
├── src/
│   ├── components/            # 通用组件
│   │   ├── Layout/           # 布局组件
│   │   ├── TodoCard/         # 待办卡片
│   │   ├── TodoForm/         # 待办表单
│   │   ├── FilterBar/        # 筛选栏
│   │   └── ProtectedRoute/   # 路由保护
│   ├── pages/                 # 页面组件
│   │   ├── Login/            # 登录页
│   │   ├── Register/         # 注册页
│   │   ├── TodoList/         # 待办列表页
│   │   ├── TodoDetail/       # 待办详情页
│   │   ├── Settings/         # 设置页
│   │   └── Statistics/       # 统计页
│   ├── store/                 # 状态管理 (Zustand)
│   │   ├── authStore.ts      # 认证状态
│   │   └── todoStore.ts      # 待办状态
│   ├── services/              # API服务
│   │   ├── supabase.ts       # Supabase配置
│   │   ├── authService.ts    # 认证服务
│   │   └── todoService.ts    # 待办服务
│   ├── types/                 # TypeScript类型
│   ├── utils/                 # 工具函数
│   ├── App.tsx                # 根组件
│   ├── main.tsx               # 入口文件
│   └── index.css              # 全局样式
├── supabase/
│   └── migrations/            # 数据库迁移
├── .env.example               # 环境变量示例
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── vercel.json               # Vercel配置
```

## 数据库设计

### users表 (Supabase Auth 内置)
- id (uuid, PK)
- email (text, unique)
- encrypted_password (text)
- created_at (timestamp)
- updated_at (timestamp)

### todos表
- id (uuid, PK)
- user_id (uuid, FK -> users.id)
- title (varchar, not null)
- description (text)
- due_date (timestamp)
- priority (enum: low, medium, high)
- status (enum: pending, completed)
- tags (text[])
- is_recurring (boolean)
- recurrence_pattern (jsonb)
- created_at (timestamp)
- updated_at (timestamp)

## 部署到 Vercel

### 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/todolist-pro)

### 手动部署

1. 连接您的GitHub仓库到Vercel
2. 设置环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. 部署完成

## 安全特性

- 密码加密存储 (bcrypt)
- JWT token认证
- 行级安全策略 (RLS) 确保数据隔离
- HTTPS传输

## 浏览器支持

- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

## 许可证

MIT License
