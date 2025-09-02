# Node.js 便携版下载说明

## 📥 下载步骤

1. **访问官网**
   - 打开浏览器，访问: https://nodejs.org/en/download/

2. **选择版本**
   - 选择 "LTS" 版本 (推荐 v20.x)
   - 点击 "Windows Binary (.zip)" 下载

3. **解压文件**
   - 下载完成后，解压zip文件
   - 将所有文件复制到: `d:\APP\lawapp\node\`
   - 确保 `node.exe` 直接在 `node` 文件夹内

## 📁 正确的目录结构

```
d:\APP\lawapp\
├── node\
│   ├── node.exe          ← 这个文件必须存在
│   ├── npm.cmd           ← npm命令文件
│   ├── npx.cmd           ← npx命令文件
│   └── node_modules\     ← Node.js内置模块
├── src\
├── package.json
└── quick-start.bat
```

## ✅ 验证下载

下载完成后，在项目根目录运行:
```bash
.\node\node.exe --version
```

如果显示版本号，说明下载成功！

## 🚀 启动项目

```bash
.\quick-start.bat
```

---
**重要**: 确保 `node.exe` 文件直接在 `d:\APP\lawapp\node\` 目录中
