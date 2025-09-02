@echo off
echo 🚀 法律咨询应用快速启动脚本
echo.

REM 检查便携版Node.js是否存在
if exist "node\node.exe" (
    echo ✅ 检测到便携版Node.js
    echo 📦 安装依赖...
    node\npm.cmd install
    echo.
    echo 🌐 启动开发服务器...
    node\npm.cmd start
) else (
    echo ❌ 未找到便携版Node.js
    echo.
    echo 📥 请先下载Node.js便携版:
    echo    1. 访问: https://nodejs.org/en/download/
    echo    2. 下载 "Windows Binary (.zip)"
    echo    3. 解压到项目的 node 文件夹
    echo.
    echo 💡 或者运行: .\portable-node-setup.ps1
    pause
)
