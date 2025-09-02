# npm缺失问题解决方案

## 🚨 **当前问题**
- Node.js v22.19.0 已安装（便携版）
- npm工具缺失 - 便携版仅包含node.exe
- 无法安装项目依赖

## 🔧 **解决方案**

### **方案1: 下载完整Node.js安装包（推荐）**

1. **卸载当前便携版**
   ```powershell
   Remove-Item "d:\APP\lawapp\node" -Recurse -Force
   ```

2. **下载完整版Node.js**
   - 访问: https://nodejs.org/
   - 点击 "Download Node.js (LTS)" 绿色按钮
   - 下载 "Windows Installer (.msi)" 版本

3. **安装Node.js**
   - 运行下载的.msi文件
   - 选择 "Add to PATH" 选项
   - 完成安装

4. **验证安装**
   ```bash
   node --version
   npm --version
   ```

### **方案2: 使用Yarn包管理器**

1. **安装Yarn**
   ```powershell
   # 使用现有的node.exe安装yarn
   .\node\node.exe -e "console.log('Installing Yarn...')"
   ```

2. **下载Yarn**
   - 访问: https://yarnpkg.com/getting-started/install
   - 下载yarn的单文件版本

### **方案3: 手动配置npm**

1. **下载npm包**
   - 访问: https://registry.npmjs.org/npm/-/npm-10.8.2.tgz
   - 下载并解压到node目录

## ⚡ **立即执行**

推荐执行方案1，下载完整的Node.js安装包：

1. 访问 https://nodejs.org/
2. 下载 Windows Installer (.msi)
3. 安装后验证: `npm --version`
4. 安装依赖: `npm install`
5. 启动项目: `npm start`

---
**状态**: 等待npm工具安装
