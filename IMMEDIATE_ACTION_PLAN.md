# 立即行动计划

## 🎯 **当前状态**
- Node.js系统级故障，无法正常工作
- 已创建便携版Node.js目录: `d:\APP\lawapp\node`
- 需要手动下载并配置便携版Node.js

## ⚡ **立即执行步骤**

### **步骤1: 下载便携版Node.js**
1. 访问: https://nodejs.org/en/download/
2. 点击 "Windows Binary (.zip)" 下载
3. 推荐下载 Node.js v20.x LTS 版本

### **步骤2: 解压到项目目录**
```powershell
# 将下载的zip文件解压到:
# d:\APP\lawapp\node\
# 确保node.exe直接在node文件夹内
```

### **步骤3: 验证安装**
```powershell
# 在项目根目录执行:
.\node\node.exe --version
.\node\npm.cmd --version
```

### **步骤4: 清理并重新安装项目依赖**
```powershell
# 删除现有依赖
Remove-Item node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item yarn.lock -Force -ErrorAction SilentlyContinue

# 使用便携版npm安装
.\node\npm.cmd install
```

### **步骤5: 启动开发服务器**
```powershell
# 使用便携版npm启动
.\node\npm.cmd start
```

## 🔧 **备选方案**

如果便携版也无法工作:

### **方案A: 使用Yarn Berry (零安装)**
```powershell
# 下载yarn.js到项目目录
# 使用: node yarn.js install
```

### **方案B: 使用Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 19006
CMD ["npm", "start"]
```

## 📋 **文件清单**
- ✅ `portable-node-setup.ps1` - 便携版安装脚本
- ✅ `EMERGENCY_FIX_GUIDE.md` - 紧急修复指南
- ✅ `fix-environment.ps1` - 环境修复脚本
- ✅ `manual-fix.ps1` - 手动修复脚本

## 🎯 **成功标志**
- [ ] `.\node\node.exe --version` 输出版本号
- [ ] `.\node\npm.cmd --version` 输出版本号
- [ ] `.\node\npm.cmd start` 成功启动开发服务器
- [ ] 浏览器能访问 http://localhost:19006
- [ ] Expo Go能扫码连接

---
**创建时间**: 2025-08-31 12:22  
**状态**: 等待手动下载Node.js便携版
