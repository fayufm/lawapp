# 法律咨询应用 (LawApp)

一个基于React Native + Expo的专业法律咨询匹配平台，连接律师与客户。

## 🚀 功能特性

### 双角色系统
- **客户端**: 搜索律师、发起咨询、案件跟踪
- **律师端**: 接单管理、客户沟通、数据分析

### 核心功能
- 🔐 **用户认证** - 登录、注册、密码重置
- 🔍 **律师搜索** - 多条件筛选、地理位置、专业领域
- 💬 **实时聊天** - 律师客户沟通
- 📋 **案件管理** - 案件跟踪、状态更新
- 🔔 **通知系统** - 消息推送、状态提醒
- ⭐ **评价系统** - 律师评分、客户反馈
- 📊 **数据分析** - 律师业务统计

## 🛠️ 技术栈

- **前端框架**: React Native + Expo
- **开发语言**: TypeScript
- **导航系统**: React Navigation v6
- **状态管理**: React Context API
- **数据存储**: Expo SecureStore
- **网络请求**: Fetch API
- **UI组件**: 自定义组件库

## 📦 安装和运行

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0
- Expo CLI
- Android Studio (Android开发)
- Xcode (iOS开发)

### 快速开始

```bash
# 克隆项目
git clone https://github.com/fayufm/lawapp.git
cd lawapp

# 安装依赖
npm install

# 启动开发服务器
npx expo start

# 或使用特定模式
npx expo start --tunnel    # 隧道模式
npx expo start --localhost # 本地模式
```

### 移动端测试
1. 安装 Expo Go 应用
2. 扫描二维码连接
3. 或使用模拟器测试

## 🏗️ 项目结构

```
src/
├── components/          # 可复用组件
│   ├── common/         # 通用组件
│   ├── lawyer/         # 律师专用组件
│   └── social/         # 社交功能组件
├── contexts/           # React Context
├── hooks/              # 自定义Hooks
├── navigation/         # 导航配置
├── screens/            # 页面组件
├── services/           # API服务
├── types/              # TypeScript类型定义
└── utils/              # 工具函数
```

## 🔧 配置说明

### API配置
编辑 `src/utils/apiConfig.ts` 配置后端API地址：

```typescript
export const API_CONFIG = {
  DEV: {
    BASE_URL: 'http://localhost:3000/api',
  },
  PROD: {
    BASE_URL: 'https://your-api-domain.com/api',
  },
};
```

### 环境变量
创建 `.env` 文件配置敏感信息：

```env
API_BASE_URL=your_api_url
GOOGLE_MAPS_API_KEY=your_maps_key
```

## 🚀 部署

### 构建应用
```bash
# Android APK
npx expo build:android

# iOS IPA
npx expo build:ios

# Web版本
npx expo export:web
```

### 发布到应用商店
```bash
# 发布到Expo
npx expo publish

# 构建独立应用
npx expo build:android --type apk
npx expo build:ios --type archive
```

## 🔍 故障排除

### 常见问题

1. **连接问题**
   ```bash
   # 清理缓存
   npx expo start --clear
   
   # 使用隧道模式
   npx expo start --tunnel
   ```

2. **依赖问题**
   ```bash
   # 重新安装依赖
   rm -rf node_modules
   npm install
   ```

3. **网络配置**
   - 运行 `fix-network.bat` 配置防火墙
   - 确保设备在同一WiFi网络

## 📝 开发指南

### 代码规范
- 使用 TypeScript 严格模式
- 遵循 ESLint 配置
- 组件使用函数式写法
- 使用 React Hooks

### 提交规范
```bash
git commit -m "feat: 添加新功能"
git commit -m "fix: 修复bug"
git commit -m "docs: 更新文档"
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 联系方式

- 邮箱: 342602677@qq.com
- GitHub: [@fayufm](https://github.com/fayufm)

---

**法律咨询应用** - 专业、可靠、便捷的法律服务平台
