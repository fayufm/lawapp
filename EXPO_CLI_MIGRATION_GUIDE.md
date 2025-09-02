# Expo CLI 版本问题解决方案

## 🔍 问题分析

**错误信息**: 
- "The legacy expo-cli does not support Node +17"
- "'expo-cli doctor' is not supported for SDK 46 and higher"

**根本原因**: 
- 使用了过时的全局 expo-cli
- 新版 Expo SDK (53) 需要使用本地 CLI

## ✅ 解决方案

### 1. 使用新版本 Expo CLI 命令

**旧命令** → **新命令**:
```bash
# 旧版本 (不再支持)
expo doctor
expo start

# 新版本 (推荐使用)
npx expo doctor
npx expo start
```

### 2. 项目检查命令
```bash
# 检查项目健康状态
npx expo doctor

# 启动开发服务器
npx expo start

# Web版本测试
npx expo start --web

# 隧道模式 (华为手机推荐)
npx expo start --tunnel
```

### 3. 可选: 卸载全局 expo-cli
```bash
# 卸载旧版全局CLI (可选)
npm uninstall -g expo-cli

# 或使用 yarn
yarn global remove expo-cli
```

## 🚀 立即可用的命令

### 启动应用测试
```bash
# 方式1: 标准启动
npx expo start

# 方式2: Web版本 (华为手机推荐)
npx expo start --web

# 方式3: 隧道模式 (网络问题时使用)
npx expo start --tunnel
```

### 项目检查
```bash
# 检查项目配置
npx expo doctor

# 查看Expo版本
npx expo --version

# 检查依赖
npm list expo
```

## 📱 华为手机测试建议

由于华为Nova 11的兼容性问题，推荐测试顺序:

1. **Web版本测试** (最稳定):
   ```bash
   npx expo start --web
   ```

2. **隧道模式** (绕过网络限制):
   ```bash
   npx expo start --tunnel
   ```

3. **标准模式** (网络正常时):
   ```bash
   npx expo start
   ```

## 🎯 下一步操作

1. 使用 `npx expo start --web` 在浏览器中测试应用
2. 验证所有功能正常工作
3. 如需在华为手机测试，使用隧道模式
4. 考虑构建APK进行真机测试

## 💡 注意事项

- 所有 `expo` 命令前加 `npx`
- Web版本可以测试大部分功能
- 华为手机建议使用隧道模式或构建APK
- 项目代码无需修改，只是CLI使用方式变化
