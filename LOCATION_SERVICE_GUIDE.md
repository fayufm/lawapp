# 位置服务开发指南

## 🎯 问题解决方案

现在已经实现了智能的位置服务配置，可以根据不同环境自动选择合适的位置获取策略。

## 📱 环境配置

### 开发环境
- **模拟器**：自动使用默认位置（北京），避免API错误
- **真实设备**：可以尝试获取真实位置
- **配置文件**：`src/utils/environment.ts`

### 生产环境
- **自动启用**：真实位置服务
- **降级处理**：如果位置服务不可用，自动使用默认位置

## 🔧 开发时使用真实位置的方法

### 方法1：修改环境配置
在 `src/utils/environment.ts` 中修改开发环境配置：

```typescript
development: {
  useRealLocation: true, // 改为 true
  defaultLocation: {
    latitude: 39.9042,
    longitude: 116.4074,
    address: '北京市'
  }
}
```

### 方法2：在真实设备上测试
1. 使用 `expo start` 启动开发服务器
2. 在真实手机上安装 Expo Go 应用
3. 扫描二维码在真实设备上运行
4. 真实设备会自动尝试获取位置权限

### 方法3：模拟器位置设置
**iOS模拟器**：
1. 模拟器菜单 → Device → Location → Custom Location
2. 输入经纬度坐标
3. 重启应用测试

**Android模拟器**：
1. 打开 Extended Controls (...)
2. 选择 Location 标签
3. 设置自定义位置
4. 点击 "Send" 发送位置

## 🚀 生产环境部署

### EAS Build 配置
确保 `app.json` 中包含位置权限配置：

```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "此应用需要位置权限来查找附近的律师。"
        }
      ]
    ],
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION"
      ]
    }
  }
}
```

### 构建命令
```bash
# 开发构建
eas build --profile development

# 生产构建
eas build --profile production
```

## 📊 当前行为

### 开发环境（模拟器）
1. 点击"附近律师" → 立即使用北京作为默认位置
2. 不会请求位置权限
3. 不会出现任何错误

### 开发环境（真实设备）
1. 点击"附近律师" → 尝试获取真实位置
2. 如果位置服务可用 → 请求权限并获取位置
3. 如果位置服务不可用 → 使用默认位置

### 生产环境
1. 始终尝试获取真实位置
2. 完整的权限请求流程
3. 错误时自动降级到默认位置

## 🛠️ 调试技巧

### 查看当前环境
在代码中添加调试信息：

```typescript
import { shouldUseRealLocation, getCurrentConfig } from '../utils/environment';

console.log('Should use real location:', shouldUseRealLocation());
console.log('Current config:', getCurrentConfig());
```

### 强制启用位置服务
临时测试时，可以直接修改 `shouldUseRealLocation` 函数返回 `true`。

### 位置权限测试
1. 首次运行时会请求位置权限
2. 拒绝权限后，应用会使用默认位置
3. 可以在设备设置中重新授权

## 📝 最佳实践

1. **开发阶段**：使用默认位置，避免权限复杂性
2. **测试阶段**：在真实设备上测试完整流程
3. **生产部署**：确保权限配置正确
4. **用户体验**：始终提供降级方案

这样的配置确保了开发时的便利性和生产环境的完整功能。
