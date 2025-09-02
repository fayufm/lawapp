@echo off
echo ========================================
echo 手动创建v1.0.1分支 - 环境修复版本
echo ========================================

echo.
echo 由于环境问题，请按以下步骤手动操作：
echo.

echo 1. 重启电脑清理环境变量
echo 2. 以管理员身份运行PowerShell
echo 3. 执行以下命令：

echo.
echo cd /d "d:\APP\lawapp"
echo git checkout -b v1.0.1
echo git add .
echo git commit -m "v1.0.1: 法律咨询应用稳定版本"
echo git push -u origin v1.0.1

echo.
echo 或者使用GitHub Desktop客户端：
echo 1. 打开GitHub Desktop
echo 2. 添加本地仓库 d:\APP\lawapp
echo 3. 创建新分支 v1.0.1
echo 4. 提交所有更改
echo 5. 推送到GitHub

echo.
echo 仓库地址: https://github.com/fayufm/lawapp
echo.
echo ========================================
echo 环境修复后的替代方案
echo ========================================

pause
