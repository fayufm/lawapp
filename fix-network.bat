@echo off
echo 正在配置Expo开发服务器的防火墙规则...
echo.

REM 添加入站规则允许Expo端口
netsh advfirewall firewall add rule name="Expo CLI 8081" dir=in action=allow protocol=TCP localport=8081
netsh advfirewall firewall add rule name="Expo CLI 19000" dir=in action=allow protocol=TCP localport=19000
netsh advfirewall firewall add rule name="Expo CLI 19001" dir=in action=allow protocol=TCP localport=19001
netsh advfirewall firewall add rule name="Expo CLI 19002" dir=in action=allow protocol=TCP localport=19002

REM 添加出站规则
netsh advfirewall firewall add rule name="Expo CLI 8081 Out" dir=out action=allow protocol=TCP localport=8081
netsh advfirewall firewall add rule name="Expo CLI 19000 Out" dir=out action=allow protocol=TCP localport=19000
netsh advfirewall firewall add rule name="Expo CLI 19001 Out" dir=out action=allow protocol=TCP localport=19001
netsh advfirewall firewall add rule name="Expo CLI 19002 Out" dir=out action=allow protocol=TCP localport=19002

echo.
echo 防火墙规则配置完成！
echo.
echo 现在请尝试运行: npx expo start
echo.
pause
