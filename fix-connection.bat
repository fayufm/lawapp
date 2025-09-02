@echo off
echo 🔧 修复 Expo 连接问题...

echo 1. 停止所有 Node.js 进程...
taskkill /f /im node.exe 2>nul
taskkill /f /im expo.exe 2>nul

echo 2. 清理端口占用...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8081') do taskkill /f /pid %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :19000') do taskkill /f /pid %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :19001') do taskkill /f /pid %%a 2>nul

echo 3. 清理 Expo 缓存...
npx expo r -c 2>nul

echo 4. 等待 3 秒...
timeout /t 3 /nobreak >nul

echo 5. 启动 Expo 开发服务器...
npx expo start --tunnel --clear

pause
