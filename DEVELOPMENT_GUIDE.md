# 法律咨询应用开发指南

## 项目概述

这是一个基于 React Native + Expo 的跨平台法律咨询匹配应用，连接律师和客户，提供专业的法律咨询服务。

## 技术栈

- **前端框架**: React Native + Expo SDK ~53
- **开发语言**: TypeScript
- **导航**: React Navigation v6
- **状态管理**: React Context API
- **数据存储**: Expo SecureStore
- **测试框架**: Jest + React Native Testing Library
- **代码规范**: ESLint + Prettier

## 开发环境设置

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npx expo start
```

### 3. 运行测试
```bash
npm test
```

### 4. 代码检查
```bash
npm run lint
```

## 项目结构

```
src/
├── components/          # 可复用组件
│   ├── common/         # 通用组件
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── Toast.tsx
│   └── lawyer/         # 律师专用组件
├── constants/          # 应用常量
│   └── index.ts       # 颜色、字体、间距等
├── contexts/           # React Context
│   ├── AuthContext.tsx
│   └── ToastContext.tsx
├── hooks/              # 自定义Hooks
│   ├── useApi.ts
│   └── index.ts
├── navigation/         # 导航配置
│   └── AppNavigator.tsx
├── screens/           # 页面组件
│   ├── auth/          # 认证相关页面
│   ├── HomeScreen.tsx
│   ├── SearchScreen.tsx
│   ├── ChatScreen.tsx
│   ├── ChatDetailScreen.tsx
│   ├── LawyerDetailScreen.tsx
│   ├── LawyerProfileManagementScreen.tsx
│   ├── ConsultationRequestsScreen.tsx
│   ├── CreateConsultationScreen.tsx
│   ├── ProfileScreen.tsx
│   └── index.ts
├── services/          # API服务层
│   └── api.ts
├── types/             # TypeScript类型定义
│   └── index.ts
└── utils/             # 工具函数
    ├── validation.ts
    ├── performance.ts
    └── index.ts
```

## 开发规范

### 1. 组件开发
- 使用函数组件和Hooks
- 遵循单一职责原则
- 组件名使用PascalCase
- 文件名与组件名保持一致

### 2. 样式规范
- 使用StyleSheet.create创建样式
- 使用设计系统常量（COLORS, FONT_SIZES, SPACING）
- 避免内联样式

### 3. 状态管理
- 优先使用React Context
- 复杂状态使用useReducer
- 异步状态使用自定义useApi Hook

### 4. 错误处理
- 使用ErrorBoundary包装组件
- API调用统一错误处理
- 用户友好的错误提示

### 5. 性能优化
- 使用React.memo优化渲染
- 使用useCallback和useMemo缓存
- 图片懒加载和预加载
- 避免内存泄漏

## API设计

### 认证服务 (authService)
```typescript
- login(email, password): Promise<User>
- register(userData, userType): Promise<User>
- logout(): Promise<void>
```

### 律师服务 (lawyerService)
```typescript
- getLawyers(filters?): Promise<LawyerProfile[]>
- getLawyerById(id): Promise<LawyerProfile>
- searchLawyers(query): Promise<LawyerProfile[]>
- updateLawyerProfile(id, data): Promise<LawyerProfile>
```

### 咨询服务 (consultationService)
```typescript
- getConsultations(lawyerId?): Promise<ConsultationRequest[]>
- createConsultation(data): Promise<ConsultationRequest>
- updateConsultationStatus(id, status): Promise<void>
- acceptConsultation(id, lawyerId): Promise<void>
```

### 消息服务 (messageService)
```typescript
- getConversations(userId): Promise<Conversation[]>
- getMessages(conversationId): Promise<Message[]>
- sendMessage(message): Promise<Message>
```

## 测试策略

### 1. 单元测试
- 工具函数测试
- 组件逻辑测试
- Hook测试

### 2. 集成测试
- API服务测试
- 导航流程测试
- 用户交互测试

### 3. 测试覆盖率
- 目标覆盖率: 80%+
- 重点测试核心业务逻辑
- 测试边界情况和错误处理

## 部署流程

### 1. 开发环境
```bash
npx expo start
```

### 2. 预览构建
```bash
npx expo build:android --type apk
npx expo build:ios --type simulator
```

### 3. 生产构建
```bash
npx expo build:android --type app-bundle
npx expo build:ios --type archive
```

## 常见问题

### 1. Metro bundler 缓存问题
```bash
npx expo start --clear
```

### 2. 依赖版本冲突
```bash
npx expo install --fix
```

### 3. iOS模拟器问题
```bash
npx expo run:ios --simulator="iPhone 14"
```

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request
5. 代码审查
6. 合并到主分支

## 联系方式

- 项目维护者: 开发团队
- 邮箱: dev@lawapp.com
- 文档: https://docs.lawapp.com
