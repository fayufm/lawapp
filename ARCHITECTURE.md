# 法律咨询应用 - 架构文档

## 📁 项目结构

```
src/
├── components/           # 可复用组件
│   ├── common/          # 通用组件
│   │   ├── Button.tsx   # 按钮组件
│   │   ├── Input.tsx    # 输入框组件
│   │   ├── Card.tsx     # 卡片组件
│   │   └── index.ts     # 组件导出
│   └── lawyer/          # 律师相关组件
│       ├── LawyerCard.tsx # 律师卡片
│       └── index.ts     # 组件导出
├── constants/           # 常量定义
│   └── index.ts        # 应用常量（颜色、字体、间距等）
├── contexts/            # React Context
│   └── AuthContext.tsx # 用户认证上下文
├── navigation/          # 导航配置
│   └── AppNavigator.tsx # 主导航器
├── screens/            # 页面组件
│   ├── auth/           # 认证相关页面
│   │   ├── LoginScreen.tsx    # 登录页面
│   │   └── RegisterScreen.tsx # 注册页面
│   ├── HomeScreen.tsx         # 首页
│   ├── SearchScreen.tsx       # 搜索页面
│   ├── ChatScreen.tsx         # 聊天页面
│   ├── ProfileScreen.tsx      # 个人资料页面
│   └── LawyerDetailScreen.tsx # 律师详情页面
├── services/           # 服务层
│   └── api.ts         # API 服务（模拟数据和接口）
├── types/             # TypeScript 类型定义
│   └── index.ts       # 全局类型定义
└── utils/             # 工具函数
    └── index.ts       # 通用工具函数
```

## 🏗️ 架构设计原则

### 1. 分层架构
- **表现层 (Screens)**: 页面组件，负责用户界面展示
- **组件层 (Components)**: 可复用的UI组件
- **服务层 (Services)**: 数据获取和业务逻辑
- **工具层 (Utils)**: 通用工具函数和常量

### 2. 关注点分离
- **UI组件**: 专注于界面展示和用户交互
- **业务逻辑**: 集中在服务层和Context中
- **样式管理**: 统一的设计系统和常量
- **类型安全**: 完整的TypeScript类型定义

### 3. 可维护性
- **模块化设计**: 每个功能模块独立
- **统一的代码风格**: 一致的命名和结构
- **清晰的依赖关系**: 避免循环依赖

## 🎨 设计系统

### 颜色规范
```typescript
COLORS = {
  primary: '#2196F3',      // 主色调
  secondary: '#4CAF50',    // 辅助色
  error: '#f44336',        // 错误色
  warning: '#FF9800',      // 警告色
  success: '#4CAF50',      // 成功色
  // ... 更多颜色定义
}
```

### 字体规范
```typescript
FONT_SIZES = {
  xs: 12, sm: 14, md: 16, lg: 18,
  xl: 20, xxl: 24, xxxl: 28, title: 32
}
```

### 间距规范
```typescript
SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16,
  xl: 20, xxl: 24, xxxl: 32
}
```

## 🔧 核心功能模块

### 1. 用户认证 (AuthContext)
- 用户登录/注册
- 用户状态管理
- 安全存储用户信息

### 2. 导航系统 (AppNavigator)
- 基于用户类型的动态导航
- 标签导航和堆栈导航结合
- 路由参数传递

### 3. 数据服务 (API Services)
- **authService**: 认证相关API
- **lawyerService**: 律师数据API
- **consultationService**: 咨询服务API
- **messageService**: 消息服务API

### 4. 通用组件库
- **Button**: 多种样式的按钮组件
- **Input**: 带验证的输入框组件
- **Card**: 统一的卡片容器
- **LawyerCard**: 律师信息展示卡片

## 📱 用户角色与功能

### 律师端功能
- 查看咨询请求列表
- 接受/拒绝咨询请求
- 与客户在线沟通
- 管理个人档案

### 客户端功能
- 搜索和筛选律师
- 查看律师详细信息
- 发起咨询请求
- 与律师在线沟通

## 🔄 数据流

```
用户操作 → Screen组件 → Service层 → API调用 → 状态更新 → UI重新渲染
```

### 状态管理
- **全局状态**: 使用React Context (AuthContext)
- **本地状态**: 使用useState Hook
- **异步状态**: 使用useEffect + async/await

## 🛠️ 开发工具和依赖

### 核心依赖
- **React Native**: 移动应用框架
- **Expo**: 开发工具链
- **TypeScript**: 类型安全
- **React Navigation**: 导航管理

### 开发依赖
- **@babel/core**: JavaScript编译器
- **@types/react**: React类型定义

## 📋 编码规范

### 文件命名
- 组件文件: `PascalCase.tsx`
- 工具文件: `camelCase.ts`
- 常量文件: `index.ts`

### 组件结构
```typescript
// 1. 导入
import React from 'react';
import { ... } from 'react-native';

// 2. 类型定义
interface ComponentProps {
  // ...
}

// 3. 组件实现
export const Component: React.FC<ComponentProps> = ({ ... }) => {
  // 状态和逻辑
  
  return (
    // JSX
  );
};

// 4. 样式定义
const styles = StyleSheet.create({
  // ...
});
```

### 样式规范
- 使用设计系统常量
- 避免内联样式
- 统一的命名约定

## 🚀 部署和发布

### 开发环境
```bash
npm start          # 启动开发服务器
npm run android    # Android开发
npm run ios        # iOS开发
```

### 生产构建
```bash
eas build --platform android --profile production
eas build --platform ios --profile production
```

### 热更新
```bash
eas update --branch production
```

## 🔮 未来扩展

### 计划功能
- [ ] 实时视频通话
- [ ] 支付系统集成
- [ ] 推送通知
- [ ] 地理位置服务
- [ ] 多语言支持

### 技术优化
- [ ] 性能监控
- [ ] 错误追踪
- [ ] 单元测试
- [ ] 端到端测试

## 📚 相关文档

- [README.md](./README.md) - 项目介绍和快速开始
- [package.json](./package.json) - 依赖管理
- [tsconfig.json](./tsconfig.json) - TypeScript配置
