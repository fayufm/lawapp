@echo off
echo 正在诊断Expo启动问题...
echo.

echo 1. 检查Node.js进程...
tasklist | findstr node.exe
echo.

echo 2. 检查端口占用情况...
netstat -ano | findstr :8081
netstat -ano | findstr :19000
netstat -ano | findstr :19001
echo.

echo 3. 清理可能的残留进程...
taskkill /f /im node.exe 2>nul
taskkill /f /im expo.exe 2>nul
echo.

echo 4. 清理Expo缓存...
npx expo install --fix
echo.

echo 5. 尝试使用不同端口启动...
echo 正在启动Expo服务器（端口8082）...
npx expo start --port 8082 --clear
echo.

pause
