# 紧急修复指南

## 🚨 **当前状态**

环境修复脚本已执行，但Node.js仍然无法正常工作。这表明存在更深层的系统问题。

## ⚡ **立即执行方案**

### **方案1: 完全重装Node.js (推荐)**

1. **卸载当前Node.js**
   - 打开Windows设置 > 应用 > 搜索"Node.js"
   - 卸载所有Node.js相关程序

2. **清理残留文件**
   ```powershell
   # 删除残留目录
   Remove-Item "C:\Program Files\nodejs" -Recurse -Force -ErrorAction SilentlyContinue
   Remove-Item "$env:APPDATA\npm" -Recurse -Force -ErrorAction SilentlyContinue
   Remove-Item "$env:APPDATA\npm-cache" -Recurse -Force -ErrorAction SilentlyContinue
   ```

3. **重新安装Node.js**
   - 访问: https://nodejs.org/
   - 下载LTS版本 (推荐v18.x或v20.x)
   - 以管理员身份运行安装程序

4. **验证安装**
   ```bash
   node --version
   npm --version
   ```

### **方案2: 使用便携版Node.js**

如果无法正常安装，使用便携版：

1. **下载便携版Node.js**
   - 访问: https://nodejs.org/en/download/
   - 下载Windows Binary (.zip)

2. **解压到项目目录**
   ```powershell
   # 解压到项目根目录的node文件夹
   Expand-Archive -Path "node-v20.x.x-win-x64.zip" -DestinationPath "d:\APP\lawapp\node"
   ```

3. **使用项目本地Node.js**
   ```bash
   # 在项目目录中使用
   .\node\node.exe --version
   .\node\npm.cmd install
   .\node\npm.cmd start
   ```

### **方案3: 使用Docker (备选)**

如果系统环境问题无法解决：

1. **安装Docker Desktop**
2. **创建Dockerfile**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   EXPOSE 19006
   CMD ["npm", "start"]
   ```

3. **构建并运行**
   ```bash
   docker build -t lawapp .
   docker run -p 19006:19006 lawapp
   ```

## 🎯 **推荐执行顺序**

1. **立即执行方案1** - 完全重装Node.js
2. 如果方案1失败，执行**方案2** - 使用便携版
3. 如果都失败，考虑**方案3** - Docker环境

## 📞 **需要帮助时**

如果所有方案都无法解决问题，可能需要：
- 检查Windows系统完整性: `sfc /scannow`
- 检查磁盘错误: `chkdsk C: /f`
- 考虑重装Windows或使用虚拟机

---
**紧急修复时间**: 2025-08-31 12:14  
**状态**: Node.js系统级故障，需要完全重装
