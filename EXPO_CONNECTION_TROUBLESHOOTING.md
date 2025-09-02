# Expo 连接问题排查指南

## 问题现象
手机扫码后，电脑终端没有显示加载信息，Metro 服务器似乎没有接收到连接。

## 可能原因

### 1. 端口冲突
- 8081 端口被其他进程占用
- Metro Bundler 无法正常启动

### 2. 网络连接问题
- 手机和电脑不在同一网络
- 防火墙阻止连接
- 路由器配置问题

### 3. Expo Go 应用问题
- Expo Go 版本过旧
- 缓存问题
- 应用权限问题

## 解决步骤

### 步骤1: 清理端口和进程
```bash
# 手动执行
taskkill /f /im node.exe
npx expo start --clear
```

### 步骤2: 使用隧道模式
```bash
npx expo start --tunnel
```
隧道模式通过 Expo 服务器中转，绕过本地网络问题。

### 步骤3: 检查网络连接
1. 确保手机和电脑在同一 WiFi 网络
2. 检查防火墙设置
3. 尝试关闭 VPN

### 步骤4: 重启 Expo Go
1. 完全关闭 Expo Go 应用
2. 重新打开并扫码
3. 检查 Expo Go 是否为最新版本

### 步骤5: 使用 IP 地址连接
如果二维码不工作，可以手动输入连接地址：
```
exp://192.168.x.x:19000
```

## 调试技巧

### 查看详细日志
```bash
npx expo start --verbose
```

### 检查端口占用
```bash
netstat -ano | findstr :8081
netstat -ano | findstr :19000
```

### 重置 Expo 缓存
```bash
npx expo r -c
rm -rf node_modules
npm install
```

## 常见错误信息

### "Port 8081 is being used"
- 解决：杀死占用进程或使用其他端口
- 命令：`npx expo start --port 19002`

### "Unable to connect to Metro"
- 解决：使用隧道模式
- 命令：`npx expo start --tunnel`

### "Network request failed"
- 解决：检查网络连接和防火墙
- 尝试：重启路由器和设备

## 最佳实践

1. **使用隧道模式**：最稳定的连接方式
2. **定期清理缓存**：避免缓存冲突
3. **保持应用更新**：使用最新版本的 Expo Go
4. **检查网络环境**：确保网络稳定

## 紧急解决方案

如果以上方法都不行，可以尝试：

1. **重启所有设备**：电脑、手机、路由器
2. **使用移动热点**：手机开热点，电脑连接
3. **使用 USB 调试**：通过 ADB 连接
4. **切换到 Web 版本**：`npx expo start --web`

## 验证连接成功

连接成功后，终端应该显示：
```
› Opening exp://192.168.x.x:19000 on iPhone
› Press ? │ show all commands
Logs for your project will appear below.
```

手机上应该看到应用正常加载，而不是错误页面。
