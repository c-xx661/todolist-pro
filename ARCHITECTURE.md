# TodoList Pro 技术架构文档

## 1. 技术栈选型

### 1.1 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.x | 前端框架 |
| TypeScript | 5.x | 类型安全 |
| Vite | 5.x | 构建工具 |
| React Router | 6.x | 路由管理 |
| Zustand | 4.x | 状态管理 |
| Ant Design | 5.x | UI组件库 |
| Tailwind CSS | 3.x | 样式方案 |
| Supabase.js | 2.x | 后端SDK |

### 1.2 后端技术栈

| 技术 | 用途 |
|------|------|
| Supabase Auth | 用户认证 |
| Supabase Database (PostgreSQL) | 数据库 |
| Row Level Security (RLS) | 数据隔离 |

### 1.3 部署

| 平台 | 用途 |
|------|------|
| Vercel | 前端部署 |
| Supabase | 后端托管 |

---

## 2. 项目结构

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
│   ├── store/                 # 状态管理
│   │   ├── authStore.ts      # 认证状态
│   │   └── todoStore.ts      # 待办状态
│   ├── services/              # API服务
│   │   ├── supabase.ts       # Supabase配置
│   │   ├── authService.ts    # 认证服务
│   │   └── todoService.ts    # 待办服务
│   ├── types/                 # TypeScript类型
│   │   ├── auth.ts
│   │   └── todo.ts
│   ├── utils/                 # 工具函数
│   │   ├── dateUtils.ts
│   │   └── notification.ts
│   ├── hooks/                 # 自定义Hooks
│   │   ├── useAuth.ts
│   │   └── useTodos.ts
│   ├── App.tsx                # 根组件
│   ├── main.tsx               # 入口文件
│   └── index.css              # 全局样式
├── .env.example               # 环境变量示例
├── .env.local                 # 本地环境变量（不提交）
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── vercel.json               # Vercel配置
└── README.md
```

---

## 3. 数据库设计

### 3.1 用户表 (auth.users - Supabase内置)

Supabase Auth 自动管理用户表，包含以下字段：
- id (uuid, PK)
- email (text, unique)
- encrypted_password (text)
- created_at (timestamp)
- updated_at (timestamp)

### 3.2 待办表 (todos)

```sql
CREATE TABLE todos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title varchar(255) NOT NULL,
    description text,
    due_date timestamptz,
    priority varchar(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status varchar(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    tags text[] DEFAULT '{}',
    is_recurring boolean DEFAULT false,
    recurrence_pattern jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 创建索引
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_status ON todos(status);
CREATE INDEX idx_todos_due_date ON todos(due_date);
CREATE INDEX idx_todos_priority ON todos(priority);

-- 启用行级安全策略 (RLS)
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能看到自己的待办
CREATE POLICY "Users can view their own todos" 
    ON todos FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own todos" 
    ON todos FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own todos" 
    ON todos FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own todos" 
    ON todos FOR DELETE 
    USING (auth.uid() = user_id);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_todos_update_updated_at
    BEFORE UPDATE ON todos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
```

---

## 4. 核心模块设计

### 4.1 认证模块

#### 4.1.1 认证流程

```
用户输入邮箱密码
       ↓
调用 Supabase Auth API
       ↓
验证成功 → 获取 JWT Session
       ↓
存储 Session 到 localStorage
       ↓
跳转到待办列表页
```

#### 4.1.2 认证状态管理 (Zustand)

```typescript
// store/authStore.ts
interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}
```

### 4.2 待办模块

#### 4.2.1 数据类型定义

```typescript
// types/todo.ts
interface Todo {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_date?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  tags: string[];
  is_recurring: boolean;
  recurrence_pattern?: RecurrencePattern;
  created_at: string;
  updated_at: string;
}

interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number;
  daysOfWeek?: number[]; // 0-6 for weekly
  dayOfMonth?: number;   // for monthly
}
```

#### 4.2.2 待办服务层

```typescript
// services/todoService.ts
class TodoService {
  async getTodos(filters?: TodoFilters): Promise<Todo[]>
  async getTodoById(id: string): Promise<Todo>
  async createTodo(todo: Omit<Todo, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Todo>
  async updateTodo(id: string, updates: Partial<Todo>): Promise<Todo>
  async deleteTodo(id: string): Promise<void>
  async batchDelete(ids: string[]): Promise<void>
  async toggleStatus(id: string): Promise<Todo>
}
```

### 4.3 路由设计

```
/
├── /login           (公开) - 登录页
├── /register        (公开) - 注册页
├── /todos           (受保护) - 待办列表页 (首页)
├── /todos/:id       (受保护) - 待办详情/编辑页
├── /settings        (受保护) - 个人设置页
└── /statistics      (受保护) - 数据统计页
```

### 4.4 状态管理架构

```
┌─────────────────────────────────────────────────┐
│                  Zustand Store                  │
├────────────────────┬────────────────────────────┤
│   authStore        │     todoStore              │
│  - user            │   - todos                  │
│  - session         │   - filters                │
│  - login()         │   - sorting                │
│  - register()      │   - fetchTodos()           │
│  - logout()        │   - addTodo()              │
│                    │   - updateTodo()           │
│                    │   - deleteTodo()           │
└────────────────────┴────────────────────────────┘
                    ↓
            ┌───────────────┐
            │   Services    │
            │  (Supabase)   │
            └───────────────┘
                    ↓
            ┌───────────────┐
            │   Supabase    │
            │   Database    │
            └───────────────┘
```

---

## 5. 关键技术实现

### 5.1 Supabase 配置

```typescript
// services/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 5.2 路由保护

```typescript
// components/ProtectedRoute.tsx
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuthStore();
  
  if (isLoading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
```

### 5.3 实时订阅

```typescript
// 监听待办变化
supabase
  .channel('todos-changes')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'todos',
  }, (payload) => {
    // 更新本地状态
    handleRealtimeUpdate(payload);
  })
  .subscribe();
```

### 5.4 浏览器通知

```typescript
// utils/notification.ts
export const requestNotificationPermission = async () => {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

export const showNotification = (title: string, body: string) => {
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
};
```

### 5.5 数据统计计算

```typescript
// hooks/useStatistics.ts
const useStatistics = () => {
  const { todos } = useTodoStore();
  
  const stats = useMemo(() => ({
    total: todos.length,
    completed: todos.filter(t => t.status === 'completed').length,
    pending: todos.filter(t => t.status === 'pending').length,
    completionRate: todos.length > 0 
      ? Math.round((todos.filter(t => t.status === 'completed').length / todos.length) * 100)
      : 0,
    todayCompleted: todos.filter(t => 
      t.status === 'completed' && 
      isToday(t.updated_at)
    ).length,
    weekCompleted: todos.filter(t => 
      t.status === 'completed' && 
      isThisWeek(t.updated_at)
    ).length,
  }), [todos]);
  
  return stats;
};
```

---

## 6. 安全措施

### 6.1 数据安全
- **密码加密**：Supabase Auth 自动使用 bcrypt 加密
- **JWT认证**：所有请求携带 JWT token
- **RLS策略**：PostgreSQL 行级安全确保数据隔离
- **环境变量**：敏感配置通过环境变量管理

### 6.2 前端安全
- **输入验证**：所有用户输入进行验证
- **XSS防护**：React 自动转义输出
- **CSRF防护**：Supabase 内置 CSRF 保护

---

## 7. 性能优化

### 7.1 前端优化
- **虚拟滚动**：长列表使用虚拟滚动
- **代码分割**：React.lazy 进行路由级代码分割
- **防抖节流**：搜索和输入操作使用防抖
- **Memo优化**：使用 useMemo/useCallback 减少重渲染

### 7.2 数据库优化
- **索引优化**：为常用查询字段创建索引
- **分页查询**：大列表使用分页加载
- **查询优化**：避免 N+1 查询

---

## 8. 部署配置

### 8.1 Vercel 配置

```json
// vercel.json
{
  "version": 2,
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### 8.2 环境变量

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 9. 开发规范

### 9.1 代码规范
- 使用 ESLint + TypeScript ESLint
- 使用 Prettier 格式化代码
- 组件使用函数式组件 + Hooks
- 文件命名使用 kebab-case 或 PascalCase

### 9.2 Git 规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 重构
- test: 测试相关
- chore: 构建/工具相关

---

## 10. 后续扩展

### 10.1 功能扩展
- 任务协作功能
- 项目/文件夹管理
- 任务评论功能
- 文件附件支持
- 移动端App

### 10.2 技术扩展
- PWA 支持
- 离线优先策略
- 数据导出功能
- 第三方日历同步
- AI 智能提醒
